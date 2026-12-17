import { GetDocument } from "./storagehandler.js";

function DisplayProfile(username)
{
    GetDocument("users", username, "username").then(users => {
        if (users.error) return;
        const user = users.users[0];
        const code = `<img src="uploads/${user.pfp}">
                        <div class="ProfileInfo">
                            <p class="LeftTitle">${user.username}</p>
                            <div class="PostsInfo">
                                <p class="Caption">${user.posts.length} Posts</p>
                                <p class="Caption">${user.followers.length} Followers</p>
                                <p class="Caption">${user.following.length} Following</p>
                            </div>
                        </div>`;
        
        const profileContainer = document.getElementById("ProfileTop");
        profileContainer.innerHTML = code;
    }); 
}

export {DisplayProfile};