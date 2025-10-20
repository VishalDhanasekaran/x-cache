#!/usr/bin/env node
const express = require('express');
const { program } = require('commander');
const conf = require('conf');
const { isValidURL } = require('url-validation-checker');
const fs = require('fs').promises;
const axios = require('axios');
const app = express();

program
  .option('-p, --port <number>', 'the port on which the caching proxy server will run')
  .option('-o, --origin <string>', 'URL of the server to which the requests will be forwarded')
  .option('-c, --clear-cache', 'clear all cache');

program.parse(process.argv);

const { port, origin } = program.opts();
const CACHE = new Map();

if (!port) console.log("Required Argument Missing: port <number>");
if (!origin) console.log("Required Argument Missing: origin <url>");
if (isNaN(parseInt(port))) process.exit(console.log("Error: Port number should be a number"));
if (!isValidURL(origin)) process.exit(console.log("Error: Origin is not a valid URL"));

// Load cache file
(async () => {
  try {
    const data = await fs.readFile("./cache.json", "utf-8");
    const cacheData = JSON.parse(data || "{}");
    for (const [key, value] of Object.entries(cacheData)) {
      CACHE.set(key, value);
    }
    console.log("Cache loaded successfully");
  } catch {
    console.log("No existing cache file found, starting fresh");
  }
})();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(async (req, res) => {
  const targetURL = `http://${origin}${req.originalUrl}`;
  console.log(`This is original URL: ${req.originalUrl} and targetURL: ${targetURL}`);

  // ✅ Serve from cache if available
  if (CACHE.has(targetURL)) {
    console.log(`are u serious, is target available: ${CACHE.has(targetURL)}`);

    const cachedResponse = CACHE.get(targetURL);
    res.setHeader("X-Cache", "HIT");
    console.log("X-Cache: HIT, Body:", cachedResponse.body);

    return res.status(cachedResponse.status).send(cachedResponse.body);
  }

  //  Forward request using Axios
  try {
    const axiosConfig = {
      method: req.method,
      url: targetURL,
      headers: { ...req.headers },
      data: req.method !== "GET" && req.method !== "HEAD" ? req.body : undefined,
      validateStatus: () => true, // prevent axios from throwing on non-200 responses
    };

    const response = await axios(axiosConfig);

    //  Store in cache
    CACHE.set(targetURL, {
      status: response.status,
      body: response.data,
    });
    console.log(`After cache updated: `, CACHE);

    const newCache = {
      targetURL: {
        status: response.status,
        body: response.data,
      }
    }

    res.setHeader("X-Cache", "MISS");
    console.log("X-Cache: MISS");
    console.log(`data: `, response.data);
    await fs.writeFile("cache.json", JSON.stringify(Object.fromEntries(CACHE), null, 2));
    console.log("Cache written to cache.json");
    res.status(response.status).send(response.data);
  } catch (error) {
    console.error("Axios Error:", error.message);
    res.status(500).send("Error fetching the resource");
  }
});

app.listen(port, () => console.log(`Proxy running on port ${port}`));
