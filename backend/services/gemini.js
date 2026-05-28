const config = require('../config');

// Service to interact with Google Gemini API for content generation
async function generateFromPrompt(prompt) {
  const url = `${config.gemini.baseUrl}/${config.gemini.model}:generateContent?key=${config.gemini.apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
    }),
  });

  const bodyText = await response.text();

  if (!response.ok) {
    console.error('Gemini request failed', {
      status: response.status,
      body: bodyText,
    });

    throw new Error(`Gemini request failed: ${response.status}`);
  }

  const data = JSON.parse(bodyText);

  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

module.exports = {
  generateFromPrompt,
};