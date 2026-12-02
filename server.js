const { chromium } = require('playwright');
const readline = require('readline');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const pages = await context.pages();

  const rl = readline.createInterface({
    input: process.stdin,
    crlfDelay: Infinity,
  });

  for await (const line of rl) {
    try {
      const msg = JSON.parse(line);
      const { method, id: requestId } = msg;

      if (method === 'get_tabs') {
        const tabs = await Promise.all(
          pages.map(async (page) => ({
            url: page.url(),
            title: page.title(),
          }))
        );

        const response = { id: requestId, result: tabs };
        process.stdout.write(JSON.stringify(response) + '\n');
        process.stdout.flush();
      } else {
        // Respond to any other method with a simple error so Pi gets a reply
        const response = { id: requestId, error: "method_not_supported" };
        process.stdout.write(JSON.stringify(response) + '\n');
        process.stdout.flush();
      }
    } catch (e) {
      // ignore malformed lines
    }
  }

  await context.close();
  await browser.close();
})();
