import { GetDocument, GetWebService } from "./storagehandler.js";

/**Displays the users profile
 * This includes the profile picture, username, number of posts, number of followers, and number of following
 */
function DisplayProfile(username)
{
    GetDocument("users", username, "username").then(users => {
        if (users.error) return;
        const user = users.users[0];
        console.log(user);
        GetPostsCnt(username).then(postsCnt => {
            const code = `<img src="uploads/${user.pfp}">
                            <div class="ProfileInfo">
                                <p class="LeftTitle">${user.username}</p>
                                <div class="PostsInfo">
                                    <p class="Caption">${postsCnt} Posts</p>
                                    <p class="Caption">${user.followers.length} Followers</p>
                                    <p class="Caption">${user.following.length} Following</p>
                                </div>
                            </div>`;
            
            const profileContainer = document.getElementById("ProfileTop");
            profileContainer.innerHTML = code;
        });
    }); 
}

/** Gets number of posts by user */
async function GetPostsCnt(username)
{
    return await GetDocument("contents", username, "user").then(userPosts => {
        console.log(userPosts);
        if (userPosts.error) return 0;
        else return userPosts.contents.length;
    });
}

export {DisplayProfile, GetPostsCnt};