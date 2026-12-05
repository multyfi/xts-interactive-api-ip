var axios = require("axios");
var https = require("https");
var http = require("http");
var logger = require('./logger');

module.exports.processRequest = async function(method, url, headers, data, localIP) {
    try {
        var options = {
            method: method,
            url: url,
            headers: {
                "authorization": headers.authorization
            }
        };

        // Add data for POST/PUT requests
        if (method === "POST" || method === "PUT") {
            options.data = data;
        }

        // Create HTTP/HTTPS agent with local IP binding if provided
        if (localIP) {
            const agentOptions = { localAddress: localIP };
            options.httpAgent = new http.Agent(agentOptions);
            options.httpsAgent = new https.Agent(agentOptions);
        }

        logger.logFile("request object sent to the server");
        logger.logFile(JSON.stringify({
            method: options.method,
            url: options.url,
            headers: options.headers,
            data: options.data,
            localIP: localIP || 'default'
        }));
        console.log("Request sending:", JSON.stringify({
            method: options.method,
            url: options.url,
            headers: options.headers,
            data: options.data,
            localIP: localIP || 'default'
        }));
        let response = await axios(options);
        
        logger.logFile("request object received from the server");
        logger.logFile(JSON.stringify(response.data));
        
        return response.data;
    } catch (error) {
        const responseData = error.response?.data;
        console.log("Error received:", JSON.stringify({
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: responseData || error.message
        }));
        logger.logFile("exception object received from the server");
        logger.logFile(JSON.stringify({
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: responseData || error.message
        }));

        if (error.response) {
            const err = new Error(
                responseData?.message ||
                responseData?.description ||
                responseData?.error ||
                JSON.stringify(responseData) ||
                error.message
            );

            err.statusCode = error.response.status;
            err.responseData = responseData;
            err.stack = error.stack;
            throw err;
        }

        throw error;
    }
}