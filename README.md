# Advance Info Tech

Vehicle details + mobile number lookup API.

## Endpoint

GET /api/fetch?vehicle=MH12AB1234

## Response

```json
{
  "success": true,
  "vehicle_number": "MH12AB1234",
  "chassis_number": "...",
  "chassis_last5": "...",
  "mobile_number": "9XXXXXXXXX",
  "vahanx": { }
}
```

## Environment (optional)

- `VAHANX_API` – override the vahanx base URL

## Deploy

Push to GitHub, then import the repo in Vercel.
