import { GetUser } from "./algorithms.js";

function DisplayProfile(username)
{
    const user = GetUser(username);
    const code = `<img src="sprites/profile.png">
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
}

export {DisplayProfile};