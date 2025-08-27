// File: server.js
// A simple Node.js Express REST API to fetch and display the
// number of submissions from a Pageclip form.

const express = require('express');
const Pageclip = require('pageclip');

// The Pageclip API Key for authentication.
// You must replace this with your actual, private API key.
// IMPORTANT: Do not expose this key in a public repository.
const PAGECLIP_API_KEY = process.env.PAGECLIP_API_KEY;

// The ID of the form you want to fetch.
// This is the unique ID Pageclip assigns to your form.
const FORM_ID = process.env.FORM_ID;

// Initialize the Pageclip client with your API key
const pageclip = new Pageclip(PAGECLIP_API_KEY);

const app = express();
const PORT = 3000;

// Add CORS middleware to allow cross-origin requests
app.use((req, res, next) => {
    // This allows requests from any origin. For production,
    // you should replace '*' with the specific domain of your front-end.
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    next();
});

// Root endpoint to fetch and return the number of items.
app.get('/', async (req, res) => {
    try {
        // Fetch items from a named form
        let promise = pageclip.fetch(FORM_ID).then((response) => {
          console.log(
            response.status, // 200
            response.form, // 'mailinglist'
            response.data    // [Item, Item]
          );
          res.json({
            item_count: response.data.length
          });
        })
        

    } catch (error) {
        console.error('Error fetching data from Pageclip:', error);

        // Handle different types of API errors
        let statusCode = 500;
        let errorMessage = 'Internal Server Error';

        if (error.response && error.response.status === 401) {
            statusCode = 401;
            errorMessage = 'Unauthorized: Invalid Pageclip API Key. Please check your key.';
        } else if (error.response && error.response.status === 404) {
            statusCode = 404;
            errorMessage = 'Not Found: Form ID does not exist. Please check your form ID.';
        }

        res.status(statusCode).json({
            status: 'error',
            message: errorMessage
        });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
    console.log(`Open a browser to http://localhost:${PORT} to see the item count.`);
});
