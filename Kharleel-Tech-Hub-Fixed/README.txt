KHARLEEL TECH HUB WEBSITE
=========================

CONTENTS
index.html           Home and featured packages
about.html           About the business
services.html        Service catalogue and prices
contact.html         WhatsApp enquiry form
privacy.html         Privacy and analytics information
service-editor.html  Local service editor and content export
analytics.html       Local analytics report workspace
assets/              Styles, scripts, images and configuration

PREVIEW AND PUBLISH
Extract the complete ZIP. Open index.html to preview the site. For publishing,
upload the contents of the folder, keeping the assets folder beside the pages.
The website uses relative paths and can be hosted as a static site.

GA4 SETUP
1. Create or select a Google Analytics 4 property and web data stream for the site.
2. Edit assets/analytics-config.js. Enter the stream's G- measurement ID as
   measurementId and the numeric property ID as propertyId.
3. Publish the complete site. Analytics remains off until a valid measurement ID
   is entered and a visitor chooses Allow analytics.
4. Open Google Analytics Realtime to view incoming activity. The Analytics
   Workspace link opens the property Realtime report when propertyId is set.

Google's setup guide
https://support.google.com/analytics/answer/14183469
Measurement ID guide
https://support.google.com/analytics/answer/12270356

REPORT WORKSPACE
Open analytics.html directly. Live reports, including real-time users, are in
Google Analytics and require access to the property. This workspace contains no
server data and has no separate login. It displays only sample data on request
or CSV files selected locally in the browser. It does not fetch live GA4 data.

To explore a report, export a CSV from GA4 using Share this report, Download File,
Download CSV. Choose the matching report type in the workspace and import it.
Import each breakdown separately, using the same date range in GA4. Daily totals
need Date and Total users or Users. Views, Sessions, Average engagement time per
session and Event count are optional. The daily CSV download includes these
metrics when available. You may enter the GA4 total users for the selected period
in the optional field. Without it, the visitor card sums daily users, which may
count returning visitors more than once.

For devices, include Operating system and Device category. For locations, include
Country, Region and City where available. For traffic sources, use Session source
/ medium or Session source. For pages, use Page path and screen class or Page
title and screen class. Each breakdown needs a numeric metric such as Views,
Total users or Sessions. The workspace shows the eight largest rows. CSV formats
vary across reports and may need column headings adjusted to match these names.
Files stay in the open tab and are cleared on reload.

Google report export guide
https://support.google.com/analytics/answer/9317657

PRIVACY AND MEASUREMENT
The tag loads only after opt-in. Visitors can change their choice in the footer.
The site sends page views, WhatsApp clicks, enquiry starts and page load timing.
It does not include form names, phone numbers or messages in custom events.
The page URL sent by the site excludes query strings except recognized campaign
source and medium values. Google Analytics can provide approximate geography and
device data subject to availability. Configure and review GA4 collection settings,
retention and your published privacy notice before collecting visitor data.
The privacy page is a starting draft and should be reviewed for your actual
business practices and applicable requirements. Review GA4 enhanced measurement
settings to avoid collecting events you do not need. The page_load event includes
load_time_ms for use as a custom metric in GA4 if you choose to register it.

SERVICE EDITOR
Open service-editor.html to prepare service changes, including optional photos.
Export services-data.js and replace assets/services-data.js before publishing.
The editor exports a file locally. It does not include a login or publish directly.

CONTACT
09030086299
kharleeltechub@gmail.com
Kaduna, Nigeria

Individual service prices are listed after the featured packages in services.html. Edit the price catalogue there to update these prices.
