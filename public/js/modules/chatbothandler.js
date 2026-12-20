import { PostWebService } from "./storagehandler.js";

/**
 * Takes users prompt and displays the output from chatgpt into the innerHTML of the outputID
 * @param {string} userPrompt 
 * @param {string} outputID 
 */
function Chatbotter(userPrompt, outputID)
{
    PostWebService("chatbot", {prompt: userPrompt}, "body").then(output => {
        document.getElementById(outputID).innerHTML = output;
    });
}

export {Chatbotter};