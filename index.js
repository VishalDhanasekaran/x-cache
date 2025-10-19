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
if (options.port) {
  app.listen(options.port, () => {
    console.log('Proxy running on port', options.port);
  });
}


