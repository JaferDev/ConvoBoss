import { ReadStorage } from "./storagehandler.js";

function GetFirstN(posts, numPosts)
{
    return ShuffleArray(posts).slice(0, numPosts - 1);
}

function ShuffleArray(array) 
{
    for (let i = array.length - 1; i >= 1; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function GetUser(username)
{
    const users = ReadStorage("users");
    for(let i = 0; i < users.length; i++) if (users[i].username == username) return users[i];
}

function GetPost(postID)
{
    const posts = ReadStorage("posts");
    for(let i = 0; i < posts.length; i++) if (posts[i].postID == postID) return posts[i];
}



export {GetFirstN, ShuffleArray, GetUser, GetPost};