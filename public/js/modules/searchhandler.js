import { GetDocument } from "./storagehandler.js";
import { GetPostsCnt } from "./profilehandler.js";
/**
 * Searches for user if given a searchPrompt: str
 */
class Searcher
{
    constructor(searchPrompt)
    {
        this.searchPrompt = searchPrompt;
    }

    async __SearchProfile()
    {
        if (this.searchPrompt === "") return [];
        return await GetDocument("users", this.searchPrompt, "usernameSubstring").then(fitUsers => {
            if (fitUsers.error) return [];
            return fitUsers.users;
        })
    }
    /**
     * Gets search results and displays each result onto div id="SearchResults"
     */
    DisplaySearchResults()
    {
        this.__SearchProfile().then(resultUsers => {
            console.log(resultUsers);
            const searchResultsElement = document.getElementById("SearchResults");
            let htmlCode = "";

            resultUsers.forEach(user => {
                GetPostsCnt(user.username).then(postsCnt => {
                    htmlCode += `<div class="SearchProfile" onclick="GoToProfile('${user.username}')">
                                <img src="uploads/${user.pfp}">
                                <p class="Title">${user.username}</p>
                                <div>
                                    <p class="Caption">${postsCnt} posts</p>
                                    <p class="Caption">${user.followers.length} followers</p>
                                    <p class="Caption">${user.following.length} following</p>
                                </div>        
                            </div>`;
                    searchResultsElement.innerHTML = htmlCode;
                });          
            });            
        });
    }
}

export { Searcher };