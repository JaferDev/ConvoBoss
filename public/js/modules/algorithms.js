import { GetDocument } from "./storagehandler.js";

function GetFirstN(posts, numPosts)
{
    return ShuffleArray(posts).slice(0, numPosts);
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

function TruncateDecimals(floatValue, decimalCount)
{
    let multiplier = Math.pow(10, decimalCount),
        adjustedNum = floatValue * multiplier,
        truncatedNum = Math[adjustedNum < 0 ? 'ceil' : 'floor'](adjustedNum);

    return truncatedNum / multiplier;
}

export {GetFirstN, ShuffleArray, GetUser, GetPost, TruncateDecimals};