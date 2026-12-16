# SIMOBILE

SIMOBILE is an Ionic and Angular point-of-sale application for Toko Makmur Jaya. Staff can manage products, record sales, review transactions and locate store branches.

## 1. Installation

Install Node.js with npm, Git and the Ionic CLI. The project was built using Node.js 24.19.0. Git is optional if you use a downloaded ZIP.

Install the Ionic CLI once per computer.

```bash
npm install -g @ionic/cli
```

Clone the repository and open the project folder.

```bash
git clone https://github.com/skibidiskrrt/SIMOBILE-Midterm.git
cd SIMOBILE-Midterm
```

If you downloaded the ZIP, extract it and open a terminal in the folder containing `package.json` and `ionic.config.json`. Skip the clone commands.

Install the project dependencies from that folder.

```bash
npm install
```

### Backend connection

The app uses a hosted PHP API for products and transactions. An internet connection is required for the first product download, product updates and checkout. No local PHP installation is necessary when the hosted API is available.

If you use another server, update the product API URL in `src/app/services/product-service.ts` and the transaction API URL in both `src/environments/environment.ts` and `src/environments/environment.prod.ts`. Keep the trailing slash on the product URL only.

## 2. Running the application

### Development

```bash
ionic serve
```

Open [http://localhost:8100](http://localhost:8100) if the browser does not open automatically. Press **Ctrl+C** in the terminal to stop the server.

### Production build and PWA

Run these commands from the project folder.

```bash
ionic build --configuration production
npx http-server www -p 8080 -c-1
```

Open [http://localhost:8080](http://localhost:8080). For deployment, upload the contents of `www` to the HTTPS web root so that `index.html` is directly inside it. Rebuild and upload the new files after changing the application.

### Checking offline access

1. While online, open **Products** and wait for the list to load.
2. Go to **Dashboard**. In browser developer tools, select **Network → Offline**.
3. Return to **Products** using the bottom navigation. The last saved list should appear with an offline notice.
4. Restore **No throttling** and reopen **Products** to check that the list refreshes.

Dexie stores the product list in IndexedDB for the current browser and site. To test reloading the app offline, use the production build and first confirm that the service worker is active under **Application → Service Workers**. The development server disables service worker registration.

## 3. Implemented features

| Feature | Function |
| --- | --- |
| Dashboard | Displays the number of products and transactions, the best-selling product and the total number of units sold. |
| Product management | Lists, adds, edits and deletes products. Product details include prices, category and stock. |
| Search and filters | Finds products by name and filters the list by category. |
| Product photos | Captures a photo or selects one from the gallery on supported devices. |
| Shopping cart | Adds products, changes quantities, removes items and recalculates the total. |
| Checkout | Records the customer name and optional phone number, submits the sale and updates stock. |
| Transaction history | Lists previous sales and displays customer details, dates, items, quantities, prices and totals. |
| Branch map | Shows store locations on an interactive Leaflet map. |
| Navigation and appearance | Provides a splash screen, bottom tabs, a side menu, profile, settings, an About page and dark mode. |
| Offline support | Caches the last downloaded product list, displays an offline notice and requests fresh data when connectivity returns. |

Offline access is limited to previously saved data. Recording sales and updating inventory require the server. Map tiles may also require an internet connection.

## Team Members

| Name | Student ID (NRP) |
| --- | --- |
| Liu Ya Umaya | 160923014 |
| Precilia Angelyn Lim | 160924008 |
| I Komang Aron Hendy Perkasa | 160924007 |
| Thierry Rafael Wiranaga | 160924003 |
