import { GetDocument } from "./storagehandler.js";
import { TruncateDecimals } from "./algorithms.js";

/**
 * Gets user input, gets web service "/M01087633/searchgame", passes along query url, and displays outputs after filtering out adult_only games
 * @param {string} userInput 
 * @param {string} id 
 */
function SearchGame(userInput, id)
{
    //Replace space with + to match syntax of url
    const gameName = userInput.replace(/ /g, "+");
    let htmlCode = "";
    const containerElement = document.getElementById(id);
    containerElement.innerHTML = "";
    GetDocument("searchgame", gameName, "query", "games").then(output => {
        const games = output.output;
        games.forEach(game => {
            if (game["adult_only"]) return; //For obvious reasons
            htmlCode += `<div class="SearchGame" onclick="Redirect('${game.link}')">
                                <img src="${game.image}">
                                <p class="Title">${game.name}</p>
                                <div>
                                    <p class="Caption">Rating: ${TruncateDecimals(game.rating.mean * 100, 2)}%</p>
                                    <p class="Caption">Genre: ${game.genre}</p>
                                    <p class="Caption">Year: ${game.year}</p>
                                </div>
                            </div>`;
        });

        containerElement.innerHTML = htmlCode;
    });
}



export {SearchGame};