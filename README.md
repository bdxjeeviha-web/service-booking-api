# QuickBook Home Services — Mock API Integration (Task 03)

Simulated home service booking website (**Cleaning, Drying & Painting**) built for **Swynex Technologies Curriculum V2 / Task 03: Integrate mock API**.

## Inputs & Data Fields
Uses all **24 records** and **5 fields** from `practice-data.csv` with realistic fictional home service names (preserving exact `service_id`, `duration_min`, `price`, and `available_slot` values):
- `service_id` (synthetic ID, e.g., `SERVICE-0001`)
- `name` (fictional home service name, e.g., `Deep Home Cleaning`, `Express Clothes Drying`, `Full Room Wall Painting`)
- `duration_min` (duration in minutes)
- `price` (synthetic price value)
- `available_slot` (time slot, e.g., `09:00`, `11:00`, `15:30`)

## Features
- **Mock Service Endpoint (`GET /api/services`)**: Returns all 24 records with an 800ms simulated loading state and spinner.
- **Mock Booking Endpoint (`POST /api/bookings`)**: Simulates booking submission with a 900ms loading state, form validation, and conflict prevention.
- **Search & Slot Filter**: Filter services by name/ID or time slot.
- **Live Validation Evidence Log**: Built-in API activity console showing status codes (`200 OK`, `201 Created`, `400`, `409`, `422`).

## How to Run on GitHub Pages
1. Extract the ZIP file and upload all 7 files to the root of your GitHub repository.
2. Go to **Settings -> Pages**.
3. Under **Source**, choose **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
4. Open the generated GitHub Pages URL to view the live app.

## Assumptions & Limitations
- All data is synthetic and fictional; no real backend, database, authentication, or personal information is used.
- Bookings are stored in browser memory and reset on page refresh.
- Quantity constraint is set to **1–3 units per booking** to demonstrate constraint validation.
