import { GetDocument } from "./storagehandler.js";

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

async function GetUser(username)
{
    try{
        return await GetDocument("users", username, "username").then(output => {
            if (output.error) return false;
            return output.users;
        });
    }
    catch(err){console.log(err);}
}

function GetPost(postID)
{
    GetDocument("contents", postID, "postID").then(posts => {
        if (!posts) return false;
        return posts[0];
    })
}

export {GetFirstN, ShuffleArray, GetUser, GetPost};