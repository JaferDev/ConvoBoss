import express from 'express';
import expressSession from 'express-session';
import bodyParser from 'body-parser';
import { Database } from './databasehandler.js';

const app = express();
const database = new Database("ss5134_db_user", "gVBTAVFdvzgbSx8b", "ConvoBoss");

app.use(express.static("public"));
app.use(bodyParser.json());

app.use(
    expressSession({
        secret: "123",
        cookie: {maxAge: 500000},
        resave: false,
        saveUninitialized: true
    })
);

//Data received will be verified so no need for extra verification of null values or mismatched data types

//Registration of user
app.post(`/M01087633/users`, (request, response) => {
    const userData = request.body;  
    database.InsertOne("Users", userData);
    response.send({output: "User registered succesfully"});
});

//Search for one user using query M01087633/users/?username=j4hussain1
app.get("/M01087633/users/*", (request, response) => {
    for (let key in request.query)
    {
        database.Find("Users", request.query).then(x => {
            if (x === undefined || x.length == 0) response.send({error: true});
            else response.send({users: x, error: false});
        });
    }
});

//Validates user by checking if username exists in Users Collection and checks is password input is equal to user's password
app.post(`/M01087633/login`, (request, response) => {
    //Input of form {username: "xyz"}
    console.log("POSTING");
    const userLogin = request.body;
    let user;
    database.Find("Users", {username: userLogin.username}).then(x => {
        console.log("LOGIN: ", x[0]);
        user = x[0]; 
        if (user !== undefined)
        {
            request.session.username = user.username;
            console.log("Request session",request.session);
            response.send({username: true});
        }
        else response.send({username: false});
    });
});

//Checks if Logged In
app.get(`/M01087633/login`, (request, response) => {
    console.log("GETTING");
    console.log("SESSION: ", request.session);
    if (!("username" in request.session)) {console.log("False?"); response.send({login: false});}
    else response.send({login: true, username: request.session.username});
});

//Logout
app.delete(`/M01087633/login`, (request, response) => {
    request.session.destroy(err => {
        if (err) response.send({error: JSON.stringify(err)});
        else response.send({login: false});
    });
});

//Social Networking

//Create Post
app.post("/M01087633/contents", (request, response) => {
    const newPost = request.body;
    database.InsertOne("Posts", newPost);
    database.Update("Posts", {username: newPost.user}, `{$set: {posts: ${posts.push(newPost.postId)}}`);
    response.send({output: "Successfuly added"});
});

//Search Posts using Tags
app.get("/M01087633/contents/*", (request, response) => {
    for(let key in request.query)
    {
        database.Find("Posts", request.query).then(queryPosts => {
            if (queryPosts === undefined) response.send({error: true});
            else response.send({contents: queryPosts, error: false}); 
        });
    }
});

//Follow Other User
app.post("/M01087633/follow/*", (request, response) => {
    const path = request.path;
    let userToFollow, loggedInUser;
    database.Find("Users", {username: path.substring(17)}).then(x => { userToFollow = x; }); //Since path starts with M01087633/follow/ which is 17 characters long
    database.Find("Users", {username: request.session.username}).then(x => { loggedInUser = x; });

    database.Update("Users", {username: userToFollow.username}, {$set: {followers: userToFollow.followers.push(loggedInUser)}});
    database.Update("Users", {username: loggedInUser.username}, {$set: {following: loggedInUser.following.push(userToFollow)}} );
});

//Unfollow a User
app.delete("/M01087633/follow/*", (request, response) => {
    const path = request.path;
    let userToUnfollow, loggedInUser;
    database.Find("Users", {username: path.substring(17)}).then(x => { userToUnfollow = x; }); //Since path starts with M01087633/follow/ which is 17 characters long
    database.Find("Users", {username: request.session.username}).then(x => { loggedInUser = x; });

    const newFollowers = userToUnfollow.followers.filter(username => username != loggedInUser.username);
    const newFollowing = loggedInUser.following.filter(username => username != userToUnfollow.username);
    database.Update("Users", {username: userToUnfollow.username}, `{$set: {followers: {${newFollowers} }}`);
    database.Update("Users", {username: loggedInUser.username}, `{$set: {following: {${newFollowing} }}`);
});

//Get For You Page
app.get("/M01087633/foryou", (request, response) => {
    let forYouPosts;
    database.Find("Posts", {user: {$ne: request.session.username}}).then(x => {forYouPosts = x});
    response.send({posts: forYouPosts});
});

//Get Following Page (feed)
app.get("/M01087633/feed", (request, response) => {
    let loggedInUser;
    database.Find("Users", {username: request.session.username}).then(x => {loggedInUser = x;});
    const following = loggedInUser.following;
    let feedPosts;
    database.Find("Posts", {user: {$in: following}}).then(x => { feedPosts = x });
    response.send({posts: feedPosts});
});

app.listen(8080, () => {console.log("Listening on http://localhost:8080")});