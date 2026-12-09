import { ReadStorage } from "./storagehandler.js";

/**
 * Searches for user if given a searchPrompt: str
 */
class Searcher
{
    constructor(searchPrompt)
    {
        this.searchPrompt = searchPrompt;
    }

    __SearchProfile()
    {
        if (this.searchPrompt === "") return [];
        let fitUsers = [];
        const users = ReadStorage("users")
        users.forEach(user => {
            if (user.username.toLowerCase().includes(this.searchPrompt.toLowerCase())) fitUsers.push(user);
        });

        return fitUsers;
    }
    /**
     * Gets search results and displays each result onto div id="SearchResults"
     */
    DisplaySearchResults()
    {
        const resultUsers = this.__SearchProfile();
        const searchResultsElement = document.getElementById("SearchResults");
        let htmlCode = "";

        resultUsers.forEach(user => {
            htmlCode += `<div class="SearchProfile" onclick="GoToProfile('${user.username}')">
                            <img src="sprites/profile.png">
                            <p class="Title">${user.username}</p>
                            <div>
                                <p class="Caption">${user.posts.length} posts</p>
                                <p class="Caption">${user.followers.length} followers</p>
                                <p class="Caption">${user.following.length} following</p>
                            </div>        
                        </div>`;
        });

        searchResultsElement.innerHTML = htmlCode;
    }
}

export { Searcher };