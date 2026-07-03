import dotenv from 'dotenv';
dotenv.config();

async function test() {
  const messageId = '<202605270305.26668781541@smtp-relay.mailin.fr>';
  // Brevo events endpoint
  const url = `https://api.brevo.com/v3/smtp/statistics/events?messageId=${encodeURIComponent(messageId)}`;
  
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'api-key': process.env.BREVO_API_KEY || process.env.BRAVO_API_KEY,
        'Accept': 'application/json'
      }
    });
    const data = await response.json();
    console.log(JSON.stringify(data, null, 2));
  } catch (e) {
    console.error(e);
  }
}
test();
