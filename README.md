# Picture Puzzle Studio

A clean, simple, easy-to-edit website for selling custom picture puzzles. Customers can create an account, upload a picture, pick a puzzle size, and submit the order for admin review before production.

> Important: this repository is a front-end demo that stores accounts, passwords, photos, and orders in the browser with `localStorage`. It is perfect for testing, demos, and design approval. Before taking real customer payments or private photos, connect a real backend such as Supabase, Firebase, Shopify, or a custom server.

## What is included

- Customer account creation and sign in.
- Picture puzzle order form with photo upload.
- Customer order dashboard.
- Admin password screen.
- Admin approve/reject controls for every uploaded picture.
- Export orders as JSON.
- Mobile-friendly responsive design.
- SEO starter files: `robots.txt`, `sitemap.xml`, canonical tag, and page meta description.
- Netlify hosting configuration.

## Demo controls and passwords

### Customer

Create any test customer account on the homepage. Use a password with at least 6 characters.

Example test account:

- Email: `customer@example.com`
- Password: `puzzle123`

### Admin

The demo admin password is:

```text
change-me-before-live
```

Change this before publishing by editing `ADMIN_PASSWORD` in `assets/app.js`.

## Run locally

You need Python 3 or any static web server.

```bash
npm run check
npm start
```

Then open:

```text
http://localhost:4173
```

## Editing tutorial

### Change the business name

Edit the text `Picture Puzzle Studio` in `index.html`.

### Change prices or puzzle sizes

Edit the pricing cards and the `puzzleSize` dropdown in `index.html`.

### Change colors

Edit the CSS variables at the top of `assets/styles.css`:

```css
--primary: #3f3dff;
--accent: #ffb84d;
--bg: #f7f4ef;
```

### Change the admin password

Open `assets/app.js` and replace:

```js
const ADMIN_PASSWORD = "change-me-before-live";
```

Use a stronger temporary password before publishing the demo. For real production, do not keep admin security in front-end JavaScript; use a backend login system.

## Admin workflow

1. Open the site.
2. Go to the Admin section.
3. Enter the admin password.
4. Review each uploaded image.
5. Click **Approve picture** if it is acceptable.
6. Click **Reject picture** if it is not acceptable.
7. Use **Export orders JSON** to download current orders.

## Hosting tutorial: Netlify

Netlify is the fastest option for this static site.

1. Create a free account at <https://www.netlify.com/>.
2. Push this repository to GitHub.
3. In Netlify, choose **Add new site** → **Import an existing project**.
4. Pick the GitHub repository.
5. Use these settings:
   - Build command: `npm run check`
   - Publish directory: `.`
6. Deploy the site.
7. In Netlify site settings, add your custom domain if you own one.

## Hosting tutorial: GitHub Pages

1. Push this repository to GitHub.
2. Open the repository settings.
3. Go to **Pages**.
4. Select the branch that contains this code.
5. Select `/root` as the publishing folder.
6. Save and wait for GitHub to publish the URL.

## Make it live with real accounts, private photos, and payments

For a real store, replace `localStorage` with a secure backend.

Recommended low-code production stack:

- **Frontend host:** Netlify or Vercel.
- **Database/auth/storage:** Supabase.
- **Payments:** Stripe Checkout.
- **Email updates:** Resend, Postmark, or SendGrid.
- **Admin:** Supabase row-level security plus an `admin` role.

Production requirements:

1. Store passwords only with a trusted auth provider; never in browser storage.
2. Store uploaded photos in private object storage.
3. Add admin-only permissions for approval decisions.
4. Add payment status before production starts.
5. Add terms, privacy policy, refund policy, and image-content rules.
6. Compress large images before upload.
7. Back up orders and customer data.

## Get on Google Search

You cannot force Google to rank a site instantly, but you can make it discoverable.

1. Buy or connect a domain.
2. Replace `https://example.com/` in `index.html`, `robots.txt`, and `sitemap.xml` with your real domain.
3. Deploy the site publicly.
4. Create a Google Search Console account at <https://search.google.com/search-console>.
5. Add and verify your domain.
6. Submit your sitemap URL, for example `https://yourdomain.com/sitemap.xml`.
7. Add real homepage text, business address/service area, photos, and contact details.
8. Create useful pages such as FAQ, shipping, refunds, and custom puzzle examples.

## File map

```text
index.html          Main website content and forms
assets/styles.css   Visual design and responsive layout
assets/app.js       Account demo, order demo, and admin review logic
robots.txt          Search crawler rules
sitemap.xml         Starter sitemap for Google Search Console
netlify.toml        Netlify deployment configuration
```
