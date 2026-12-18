import { GetDocument, GetWebService, PostWebService, DeleteWebService } from "./storagehandler.js";
import { ReadSession } from "./sessionhandler.js";
import { Post } from "./data.js"
import { GetFirstN } from "./algorithms.js";

let loggedInUser;

async function CreatePost(user, title, body, desc, datePosted, image)
{
    try{
        const newPost = new Post(user, title, body, desc, datePosted, image); //Add imgPath
        return await newPost.AddToStorage(image).then(output => { return output; });
    }
    catch(err){console.log("CreatePost", err);}
}

function DisplayPosts(numPosts = 5, username = "", id = "PostsArea", profilePage = false, feedType = "ForYou")
{
    document.getElementById(id).innerHTML = "";
    ReadSession().then(loggedInUser => {
        GetPosts(feedType, username).then(posts => {
            console.log(posts);
            if (posts.error) return;
            if (posts.length > numPosts) posts = GetFirstN(posts, numPosts);
            posts.forEach(post => { DisplayPost(post, id, profilePage); });
        });   
    });
}

async function GetPosts(feedType, username)
{
    try{
        switch (feedType)
        {
            case "ForYou":
                return await GetWebService("foryou", "posts");
            case "Profile":
                return await GetDocument("contents", username, "user").then(output => {
                    if (output.error) return {error: true};
                    const posts = output.contents;
                    return posts;
                });
            case "Following":
                return await GetWebService("feed", "posts");
            case "Followers":
                return await GetWebService("followers", "posts");
            default:
                return;
        }
    }
    catch(err){console.log(err);}
}

function DisplayPost(post, id = "PostsArea", profilePage)
{
    ReadSession().then(loggedInUsername => {
        GetDocument("users", loggedInUsername, "username").then(user => {
            if (user.error) return;
            else loggedInUser = user.users[0];
            GetDocument("users", post.user, "user").then(output => {
                const postUser = output.users[0];
                console.log(postUser);
                console.log(post);
                AddViewer(post);
                const htmlCode = `<div class="Post">
                                    <div class="PostHeader">
                                        <img class="postPFP" src='uploads/${postUser.pfp}' onclick="GoToProfile('${post.user}')">
                                        <p class="postAuthor">${post.user}</p>
                                ` + CheckIfProfile(profilePage, post) + `
                                    </div>  
                                    <hr>
                                    <div class="PostContent">
                                        <p class="postTitle">${post.title}</p>
                                        <img class="postImg" id="postImg${post.postID}" src="">
                                        <p class="postBody">${post.body}</p>
                                    </div>
                                    <hr>
                                    <div class="PostFooter">
                                        <img class="postHeart" id="postLike${post.postID}" src="sprites/heartunfilled.png" onclick="ClickLike(${post.postID})">
                                        <img class="postRobot" id="postRobot${post.postID}" src="sprites/robot.png" onclick="Summarise(${post.postID})">
                                        <p class="Caption">${post.desc}</p>
                                        <p class="postDate">${GetPostDate(post.datePosted)}d</p>
                                    </div>
                                    <div class="Hidden" id="summaryDiv${post.postID}">
                                        <p class="Subtitle">Summary: </p>
                                        <p class="Caption" id="postSummary${post.postID}"></p>
                                    </div>
                                </div>`;
                
                document.getElementById(id).innerHTML += htmlCode;
                if (!profilePage) DisplayFollowing(post);
                DisplayLike(post);
                CheckIfImg(post);
            });
            
        });
    });
}

function CheckIfProfile(profilePage, post)
{
    if (profilePage) return `<img src="">`;
    return `<img id="followBtn${post.postID}" class="followBtn" src="sprites/followBtn.png" onclick="ClickFollow(${post.postID})">`;
}

function CheckIfImg(post)
{
    if (post.imgPath == "") return;
    document.getElementById("postImg" + post.postID).src = `uploads/${post.imgPath}`;
}

function AddViewer(post)
{
    PostWebService("view", {postID: post.postID}, "output");
}

function GetPostDate(date)
{
    date = Date.parse(date);
    return Math.floor((Date.now() - date) / (1000 * 60 * 60 * 24));
}

function ClickLike(likedPostID)
{
    GetDocument("contents", Number(likedPostID), "postID").then(post => {
        PostWebService("like", {id: likedPostID}, "liked").then(liked => {
            if (liked) document.getElementById(`postLike${likedPostID}`).src = "sprites/heartfilled.png";
            else document.getElementById(`postLike${likedPostID}`).src = "sprites/heartunfilled.png";
        });
    });
}

function ClickFollow(postID)
{
    let isFollow = false;
    GetDocument("contents", Number(postID), "postID").then(posts => {
        console.log(posts);
        const post = posts.contents[0];
        GetDocument("users", post.user, "username").then(postUsers => {
            const postUser = postUsers.users[0];
            if (postUser.followers.includes(loggedInUser.username) || loggedInUser.following.includes(postUser.username)) 
                DeleteWebService("follow", {user: loggedInUser, postUserObj: postUser})
            else { PostWebService("follow", {user: loggedInUser, postUserObj: postUser}); isFollow = true}

            DisplayFollowing(post, isFollow);  
        });       
    });
}

function DisplayFollowing(post, isFollow)
{
    const followBtn = document.getElementById(`followBtn${post.postID}`);

    if (isFollow === undefined)
    {
        if (loggedInUser.following.includes(post.user)) isFollow = true;
        else isFollow = false;
    }
    if (isFollow) followBtn.src = "sprites/unfollowBtn.png"
    else followBtn.src = "sprites/followBtn.png"
}

function DisplayLike(post)
{
    const likeBtn = document.getElementById(`postLike${post.postID}`);
    if (post.likes.includes(loggedInUser.username)) likeBtn.src = "sprites/heartfilled.png";
    else likeBtn.src = "sprites/heartunfilled.png";
}

function CheckCharCount(inputId, countId, maxLen)
{
    const inputElement = document.getElementById(inputId);
    const countElement = document.getElementById(countId);

    inputElement.addEventListener("input", function(event)
    {
        if (inputElement.value === undefined) countElement.innerHTML = `0/${maxLen}`;
        else countElement.innerHTML = `${inputElement.value.length}/${maxLen}`;
    });
}

function Summarise(postID)
{
    GetDocument("contents", postID, "postID").then(output => {
        if (output.error) return;

        const post = output.contents[0];
        const context = {text: `Post Title: ${post.title}\nPost Body: ${post.body}\nPost Description: ${post.desc}`};
        PostWebService("summary", context, "body").then(output => {
            const summaryDiv = document.getElementById(`summaryDiv${postID}`);
            const summaryTxt = document.getElementById(`postSummary${postID}`);
            console.log(summaryDiv, summaryTxt);
            if (summaryDiv.classList.contains("Hidden")) summaryDiv.classList.add("PostSummary");
            summaryTxt.innerHTML = output;
        });
    }); 
}

export { CreatePost, ClickLike, DisplayPost, ClickFollow, DisplayPosts, CheckCharCount, Summarise };