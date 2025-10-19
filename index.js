#!/usr/bin/env node

const express = require('express');
const { program } = require('commander');
const conf = require('conf');
const {isValidURL} = require('url-validation-checker');
const fs = require('fs');
const app = express();

program
  .option('-p, --port <number>', 'the port on which the caching proxy server will run')
  .option('-o, --origin <string>', 'URL of the server to which the requests will be forwarded')
  .option('-c, --clear-cache', 'clear all cache');

program.parse(process.argv);

const options = program.opts();
const port = options.port;
const origin = options.origin;
const CACHE = new Map();

fs.readFile("./cache.json", "utf-8", (err, data) => {
  if (err) {
    console.error("Error reading cache file:", err);
  } else {
    console.log("Cache loaded successfully.");
    // Parse and store in your CACHE map
    const cacheData = JSON.parse(data || "{}");
    Object.entries(cacheData).forEach(([key, value]) => {
      CACHE.set(key, value);
    });
  }
});


if (!port) {
  console.log("Required Argument Missing : port <number>")
}

if (!origin) {
  console.log("Required Argument missing : origin <url>")
}

// Ensure the port is a valid number
if (isNaN(parseInt(port))) {
  console.log("Error: Port number should be a Number"); // Error if port is not a number
  return;
}


if (!isValidURL(origin)) {
  console.log(chalk.red("Error: Origin is not a Valid URL")); // Error if origin is not a valid URL
  return;
}

app.use("*", async(req, res)=>{
  const targetURL = currentURL + req.baseUrl;

  if(CACHE.has( targetURL)){
    const cachedReponse = CACHE.get(targetURL);
    res.setHeader("X-Cache", "HIT");

    console.log("X-Cache: hit" );
    res.status(cachedResponse.status).send(cachedReponse.body);
    return;
  }

  try{
    const response = await fetch(targetURL, {
      method: req.method,
      headers: req.headers,
      body: req.method !== "GET" && req.method !== "HEAD"? req.body : undefined,
    });

    res.setHeader("X-Cache", "MISS");
    console.log("X-Cache: MISS");
    res.status(response.status).send(body);
  }
  catch(error){
    console.error(error);
    res.status(500).send("error fetching the resource");
  }
});

if (options.port) {
  app.listen(options.port, () => {
    console.log('Proxy running on port', options.port);
  });
}
