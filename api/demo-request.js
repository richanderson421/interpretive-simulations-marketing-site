const requiredFields = ["first_name", "last_name", "email", "organization", "focus"];

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

function applyCors(req, res) {
  const requestOrigin = req.headers.origin;
  if (requestOrigin) {
    res.setHeader("Access-Control-Allow-Origin", requestOrigin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket && req.socket.remoteAddress ? req.socket.remoteAddress : "";
}

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

async function parseBody(req) {
  if (req.body && typeof req.body === "object") {
    return req.body;
  }

  if (typeof req.body === "string") {
    return req.body ? JSON.parse(req.body) : {};
  }

  const raw = await readRawBody(req);
  return raw ? JSON.parse(raw) : {};
}

function normalizeLead(input) {
  return {
    first_name: String(input.first_name || "").trim(),
    last_name: String(input.last_name || "").trim(),
    email: String(input.email || "").trim(),
    organization: String(input.organization || "").trim(),
    job_title: String(input.job_title || "").trim(),
    phone: String(input.phone || "").trim(),
    focus: String(input.focus || "").trim(),
    notes: String(input.notes || "").trim(),
    utm_source: String(input.utm_source || "").trim(),
    utm_medium: String(input.utm_medium || "").trim(),
    utm_campaign: String(input.utm_campaign || "").trim(),
    utm_term: String(input.utm_term || "").trim(),
    utm_content: String(input.utm_content || "").trim(),
    gclid: String(input.gclid || "").trim(),
    fbclid: String(input.fbclid || "").trim(),
    msclkid: String(input.msclkid || "").trim(),
    landing_page: String(input.landing_page || "").trim(),
    referrer: String(input.referrer || "").trim(),
    page_title: String(input.page_title || "").trim(),
    page_path: String(input.page_path || "").trim()
  };
}

function validateLead(lead) {
  const missing = requiredFields.filter((field) => !lead[field]);
  if (missing.length > 0) {
    return `Missing required fields: ${missing.join(", ")}`;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(lead.email)) {
    return "Please provide a valid email address.";
  }

  return "";
}

async function postToEndpoint({ endpoint, authHeader, bearerToken, payload, target }) {
  const headers = {
    "Content-Type": "application/json"
  };
  if (bearerToken) {
    headers[authHeader] = `Bearer ${bearerToken}`;
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const text = await response.text();
    const clipped = text.length > 240 ? `${text.slice(0, 240)}...` : text;
    throw new Error(`${target} rejected request (${response.status}): ${clipped}`);
  }
}

module.exports = async function handler(req, res) {
  applyCors(req, res);

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed." });
    return;
  }

  let body;
  try {
    body = await parseBody(req);
  } catch (error) {
    sendJson(res, 400, { error: "Invalid JSON payload." });
    return;
  }

  const lead = normalizeLead(body || {});
  const validationError = validateLead(lead);
  if (validationError) {
    sendJson(res, 400, { error: validationError });
    return;
  }

  const envelope = {
    source: "interpretive-simulations-marketing-site",
    submitted_at: new Date().toISOString(),
    lead,
    meta: {
      ip_address: getClientIp(req),
      user_agent: req.headers["user-agent"] || ""
    }
  };

  const sugarMarketEndpoint = process.env.SUGAR_MARKET_ENDPOINT || "";
  const sugarCrmEndpoint = process.env.SUGARCRM_ENDPOINT || "";

  if (!sugarMarketEndpoint && !sugarCrmEndpoint) {
    sendJson(res, 500, {
      error: "Lead routing is not configured. Set SUGAR_MARKET_ENDPOINT and/or SUGARCRM_ENDPOINT."
    });
    return;
  }

  const deliveries = [];
  const failures = [];

  if (sugarMarketEndpoint) {
    try {
      await postToEndpoint({
        endpoint: sugarMarketEndpoint,
        authHeader: process.env.SUGAR_MARKET_AUTH_HEADER || "Authorization",
        bearerToken: process.env.SUGAR_MARKET_BEARER_TOKEN || "",
        payload: envelope,
        target: "Sugar Market endpoint"
      });
      deliveries.push("sugar_market");
    } catch (error) {
      failures.push(error.message);
    }
  }

  if (sugarCrmEndpoint) {
    try {
      await postToEndpoint({
        endpoint: sugarCrmEndpoint,
        authHeader: process.env.SUGARCRM_AUTH_HEADER || "Authorization",
        bearerToken: process.env.SUGARCRM_BEARER_TOKEN || "",
        payload: envelope,
        target: "Sugar CRM endpoint"
      });
      deliveries.push("sugar_crm");
    } catch (error) {
      failures.push(error.message);
    }
  }

  if (deliveries.length === 0) {
    sendJson(res, 502, {
      error: "Lead submission failed in downstream integrations.",
      details: failures
    });
    return;
  }

  sendJson(res, 200, {
    ok: true,
    message: "Your demo request has been submitted.",
    delivered_to: deliveries,
    partial_failure: failures.length > 0 ? failures : undefined
  });
};
