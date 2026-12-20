import { PostWebService } from "./storagehandler.js";

function Chatbotter(userPrompt, outputID)
{
    PostWebService("chatbot", {prompt: userPrompt}, "body").then(output => {
        document.getElementById(outputID).innerHTML = output;
    });
}

export {Chatbotter};