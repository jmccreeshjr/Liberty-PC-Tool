/**
 * msauth.js — Microsoft Entra ID (OIDC) sign-in, via MSAL Node's
 * ConfidentialClientApplication (server-side auth-code flow).
 *
 * Everything here must no-op gracefully when AZURE_* env vars aren't set —
 * the app deploys before Joe sets them in Render, and it must not crash.
 */
const { ConfidentialClientApplication } = require('@azure/msal-node');

function isConfigured() {
  return !!(process.env.AZURE_TENANT_ID && process.env.AZURE_CLIENT_ID && process.env.AZURE_CLIENT_SECRET);
}

let _cca = null;
function getClient() {
  if (!isConfigured()) return null;
  if (_cca) return _cca;
  _cca = new ConfidentialClientApplication({
    auth: {
      clientId: process.env.AZURE_CLIENT_ID,
      authority: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}`,
      clientSecret: process.env.AZURE_CLIENT_SECRET,
    },
  });
  return _cca;
}

function getRedirectUri() {
  if (process.env.MS_REDIRECT_URI) return process.env.MS_REDIRECT_URI;
  // Render sets RENDER_EXTERNAL_URL automatically for every web service —
  // use it instead of hardcoding a guessed domain.
  if (process.env.RENDER_EXTERNAL_URL) return `${process.env.RENDER_EXTERNAL_URL}/auth/callback`;
  return 'http://localhost:5000/auth/callback';
}

async function getAuthCodeUrl(state) {
  const cca = getClient();
  if (!cca) throw new Error('Microsoft sign-in is not configured');
  return cca.getAuthCodeUrl({
    scopes: ['user.read'],
    redirectUri: getRedirectUri(),
    state,
  });
}

async function acquireTokenByCode(code) {
  const cca = getClient();
  if (!cca) throw new Error('Microsoft sign-in is not configured');
  return cca.acquireTokenByCode({
    code,
    scopes: ['user.read'],
    redirectUri: getRedirectUri(),
  });
}

module.exports = { isConfigured, getAuthCodeUrl, acquireTokenByCode, getRedirectUri };
