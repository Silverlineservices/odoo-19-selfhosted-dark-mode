# Dark Mode for Self-Hosted Odoo 19

A lightweight Manifest V3 Chrome extension that applies a clean dark theme to self-hosted Odoo 19 Community Edition instances without modifying Odoo's backend modules or theme system.

## Why This Exists

Self-hosted Odoo 19 Community Edition defaults to a bright white interface across its views, forms, tables, and settings panels—and installing custom server-side theme modules can complicate upgrades or require server access.

This extension lets you add your own Odoo URL directly from the toolbar popup and converts Odoo's bright surfaces to a cohesive dark charcoal palette while keeping product images, status badges, and printable PDF reports intact.

## Before & After

| Before (Default Odoo 19 Light Theme) | After (With Extension Enabled) |
| :---: | :---: |
| ![Before](images/before.jpg) | ![After](images/after.jpg) |

## Features

- **Custom URL Targeting:** Add or remove your own self-hosted Odoo URLs right from the extension popup (including a one-click **+ Add Current Tab URL** button) using per-domain optional host permissions.
- **Full Odoo 19 Coverage:** Styled specifically for Odoo 19's Bootstrap 5.3 and OWL components—including Inventory (Products, Locations, Stock, Overview charts, Moves Analysis pivots), To-dos, Discuss, Command Palette (`Ctrl+K`), and Settings.
- **Print & PDF Protection:** Keeps embedded PDF report iframes and `@media print` layouts white so invoices, delivery slips, and labels preview and print normally.
- **Instant Live Toggle:** Enable or disable dark mode on open Odoo tabs immediately without needing to reload the page.
- **Zero Data Collection:** Runs locally in your browser with no external network requests, tracking, or analytics.
- **Lightweight Manifest V3:** Uses minimal scripts and a single CSS stylesheet with negligible memory overhead.

## Installation (Manual / Developer Mode)

1. Download or clone this repository:
   ```bash
   git clone [https://github.com/](https://github.com/)<your-username>/odoo-19-dark-mode.git
