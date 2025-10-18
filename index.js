#!/usr/bin/env node

const express = require('express');
const { program } = require('commander');
const conf = require('conf');
const app = express();

program
  .option('-p, --port <number>', 'the port on which the caching proxy server will run')
  .option('-o, --origin <string>', 'URL of the server to which the requests will be forwarded')
  .option('-c, --clear-cache', 'clear all cache');

program.parse(process.argv);

const options = program.opts();

if (options.port) {
  app.listen(options.port, () => {
    console.log('Proxy running on port', options.port);
  });
}
