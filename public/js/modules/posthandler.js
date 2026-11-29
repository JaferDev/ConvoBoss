import { ReadStorage, WriteStorage, AppendStorage, UpdateStorage } from "./storagehandler.js";
import { ReadSession } from "./sessionhandler.js";
import { Post } from "./data.js"

let loggedInUser = GetUser(ReadSession("username"));

function CreatePost(user, title, body, desc, datePosted, imgPath)
{
    console.log(user, title, body, desc, datePosted);
    const newPost = new Post(user, title, body, desc, datePosted); //Add imgPath
    GetUser(user).posts.push(newPost.postID);
    AppendStorage(newPost, "posts");
}

function DisplayPosts(numPosts = 5, username = "", id = "PostsArea")
{
    loggedInUser = GetUser(ReadSession("username"));
    let posts = ReadStorage("posts");
    console.log(posts);
    if (username != "") posts = posts.filter(post => post.user == username);
    else posts = posts.filter(post => post.user != loggedInUser.username);

    if (posts.length > numPosts) posts = GetFirstN(posts, numPosts);
    posts.forEach(post => { DisplayPost(post, id); });
}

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

function DisplayPost(post, id = "PostsArea")
{
    loggedInUser = GetUser(ReadSession("username"));
    const user = GetUser(post.user);
    AddViewer(post);

    const htmlCode = `<div class="Post">
                        <div class="PostHeader">
                            <img class="postPFP" src="sprites/profile.png">
                            <p class="postAuthor">${user.username}</p>
                            <img id="followBtn${post.postID}" class="followBtn" src="" onclick="ClickFollow('${post.postID}')">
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
    DisplayFollowing(post);
}

function AddViewer(post)
{
    if (post.views.includes(loggedInUser)) return;

    post.views.push(loggedInUser.username);
    UpdateStorage("posts", "user", post, post.user);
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

function GetPostDate(date)
{
    date = Date.parse(date);
    return Math.floor((Date.now() - date) / (1000 * 60 * 60 * 24));
}

function ClickLike(postID)
{
    const post = GetPost(postID);
    console.log("Clicked Like");
    console.log(post);
    console.log(loggedInUser.username);
    if (post.likes.includes(loggedInUser.username)) UnlikePost(post);
    else LikePost(post);

    UpdateStorage("posts", "user", post, post.user);
}

function LikePost(post)
{
    console.log("Liking");
    post.likes.push(loggedInUser.username);
    document.getElementById(`postLike${post.postID}`).src = "sprites/heartfilled.png"
}

function UnlikePost(post)
{
    console.log("Unliking");
    post.likes = post.likes.filter(user => user != loggedInUser.username);
    document.getElementById(`postLike${post.postID}`).src = "sprites/heartunfilled.png"
}

function ClickFollow(postID)
{
    const post = GetPost(postID);
    const postUser = GetUser(post.user);
    if (postUser.followers.includes(loggedInUser.username)) UnfollowUser(postUser);
    else FollowUser(postUser);

    UpdateStorage("users", "username", postUser, postUser.username);
    UpdateStorage("users", "username", loggedInUser, loggedInUser.username);

    DisplayFollowing(post);    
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
    if (GetUser(post.user).followers.includes(loggedInUser.username)) followBtn.src = "sprites/followBtn.png"
    else followBtn.src = "sprites/unfollowBtn.png"
}

export { CreatePost, ClickLike, DisplayPost, ClickFollow, DisplayPosts };