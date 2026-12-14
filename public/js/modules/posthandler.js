import { ReadStorage, AppendStorage, UpdateStorage, DeleteStorage, WriteStorage } from "./storagehandler.js";
import { ReadSession } from "./sessionhandler.js";
import { Post } from "./data.js"
import { GetFirstN, GetPost, GetUser } from "./algorithms.js";

let loggedInUser;
ReadSession().then(x => {
    loggedInUser = GetUser(x);
});

function CreatePost(user, title, body, desc, datePosted, imgPath)
{
    const newPost = new Post(user, title, body, desc, datePosted); //Add imgPath
    let userObj = GetUser(user);
    userObj.posts.push(newPost.postID);

    AppendStorage(newPost, "posts");
    UpdateStorage("users", "username", userObj, user);
}

function DisplayPosts(numPosts = 5, username = "", id = "PostsArea", profilePage = false)
{
    ReadSession().then(x => {
        loggedInUser = GetUser(x);
        console.log(x);
        let posts = ReadStorage("posts");
        if (posts === null) PromptPost();

        if (username != "") posts = posts.filter(post => post.user == username);
        else posts = posts.filter(post => post.user != loggedInUser.username);

        if (posts.length > numPosts) posts = GetFirstN(posts, numPosts);
        posts.forEach(post => { DisplayPost(post, id, profilePage); });
    });
}

function DisplayPost(post, id = "PostsArea", profilePage)
{
    loggedInUser = GetUser(ReadSession().then(x => {
        const user = GetUser(post.user);
        AddViewer(post);

        const htmlCode = `<div class="Post">
                            <div class="PostHeader">
                                <img class="postPFP" src="sprites/profile.png" onclick="GoToProfile('${loggedInUser.username}')">
                                <p class="postAuthor">${user.username}</p>
                        ` + CheckIfProfile(profilePage, post) + `
                            </div>  
                            <hr>
                            <div class="PostContent">
                                <p class="postTitle">${post.title}</p>
                                <img class="postImg" src="">
                                <p class="postBody">${post.body}</p>
                            </div>
                            <hr>
                            <div class="PostFooter">
                                <img class="postHeart" id="postLike${post.postID}" src="sprites/heartunfilled.png" onclick="ClickLike('${post.postID}')">
                                <p class="Caption">${post.desc}</p>
                                <p class="postDate">${GetPostDate(post.datePosted)}d</p>
                            </div>
                        </div>`;
        
        document.getElementById(id).innerHTML += htmlCode;
        if (!profilePage) DisplayFollowing(post);
    }));
}

function CheckIfProfile(profilePage, post)
{
    if (!profilePage) return ` <img id="followBtn${post.postID}" class="followBtn" src="sprites/followBtn.png" onclick="ClickFollow('${post.postID}')">`;
    return ` <img id="deleteBtn${post.postID}" class="deleteBtn" src="sprites/delete.png" onclick="ClickDelete('${post.postID}')">`;
}

function AddViewer(post)
{
    if (post.views.includes(loggedInUser)) return;

    post.views.push(loggedInUser.username);
    UpdateStorage("posts", "postID", post, post.postID);
}

function GetPostDate(date)
{
    date = Date.parse(date);
    return Math.floor((Date.now() - date) / (1000 * 60 * 60 * 24));
}

function ClickLike(postID)
{
    const post = GetPost(postID);
    if (post.likes.includes(loggedInUser.username)) UnlikePost(post);
    else LikePost(post);

    UpdateStorage("posts", "postID", post, post.postID);
}

function LikePost(post)
{
    post.likes.push(loggedInUser.username);
    document.getElementById(`postLike${post.postID}`).src = "sprites/heartfilled.png"
}

function UnlikePost(post)
{
    post.likes = post.likes.filter(user => user != loggedInUser.username);
    document.getElementById(`postLike${post.postID}`).src = "sprites/heartunfilled.png"
}

function ClickFollow(postID)
{
    const post = GetPost(postID);
    const postUser = GetUser(post.user);
    if (postUser.followers.includes(loggedInUser.username) || loggedInUser.following.includes(postUser.username)) UnfollowUser(postUser);
    else FollowUser(postUser);

    UpdateStorage("users", "username", postUser, postUser.username);
    UpdateStorage("users", "username", loggedInUser, loggedInUser.username);

    DisplayFollowing(post);    
}

function Filter(object, objKey, value)
{
    let tempObj = {};
    for (let key in object)
    {
        if (key != objKey) tempObj[key] = object[key];
        else 
        {
            object[objKey].forEach(element => {
                if (element != value) {
                    if (tempObj[objKey] === undefined) tempObj[objKey] = [element];
                    else if (element != value) tempObj[objKey].push(element);
                }
            });
        }
    }

    return tempObj;
}

function ClickDelete(postID)
{
    let post = GetPost(postID);
    let postUser = GetUser(post.user);
    let posts = ReadStorage("posts");
    postUser = Filter(postUser, "posts", postID);
    posts = posts.filter(userPost => userPost.postID != postID);
    
    console.log(postUser);
    console.log(posts);
    UpdateStorage("users", "username", postUser, postUser.username);
    WriteStorage(posts, "posts");
}

function FollowUser(user)
{
    loggedInUser.following.push(user.username);
    user.followers.push(loggedInUser.username);   
}

function UnfollowUser(user)
{
    loggedInUser.following = loggedInUser.following.filter(username => username != user.username);
    user.followers = user.followers.filter(username => username != loggedInUser.username);
}

function DisplayFollowing(post)
{
    const followBtn = document.getElementById(`followBtn${post.postID}`);
    if (GetUser(post.user).followers.includes(loggedInUser.username)) followBtn.src = "sprites/unfollowBtn.png"
    else followBtn.src = "sprites/followBtn.png"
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

export { CreatePost, ClickLike, DisplayPost, ClickFollow, DisplayPosts, CheckCharCount, ClickDelete };