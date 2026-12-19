import { GetDocument } from "./storagehandler.js";

function SearchCard(userInput, id)
{//query = q?pokemon=charizard
    console.log("Card Searching Start");
    const pokemonName = userInput.replace(/ /g, "+");
    let htmlCode = "";
    const containerElement = document.getElementById(id);
    containerElement.innerHTML = "";
    GetDocument("searchcard", pokemonName, "pokemon", "q").then(output => {
        const cards = output.output;
        console.log(cards);
        cards.forEach(card => {
            console.log(card);
            htmlCode += `<div class="SearchGame" onclick="Redirect('${card.url}')">
                                <p class="Title">${card.name}</p>
                                <div>
                                    <p class="Caption">Ungraded: ${card.value.currency} ${card.value.ungraded}</p>
                                    <p class="Caption">PSA10: ${card.value.currency} ${card.value.psa10}</p>
                                    <p class="Caption">Set: ${card.set}-${card.number}</p>
                                </div>
                            </div>`;
        });

        containerElement.innerHTML = htmlCode;
    });
}

export {SearchCard};