#!/usr/bin/env node

const express = require('express');
const {program} = require('commander');
const conf = new(require('conf'))()
program.parse();

program
    .option('-p, --port <number>', 'the port on which the caching proxy server will run')
    .option('-o, --origin <string>', 'URL of the server to which the requests will be forwarded')
    .option('-c, --clear-cache', 'clear all cache')

const options = program.opts();

