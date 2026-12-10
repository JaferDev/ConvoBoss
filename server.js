import express from 'express';
import expressSession from 'express-session';
import bodyParser from 'body-parser';
import { Database } from './databasehandler';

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
app.get("M01087633/users/*", (request, response) => {
    for (let key in request.query)
    {
        const user = database.Find("Users", {key: request.query[key]});
        if (user === undefined) response.send({error: "User not found"});
        else response.send({user: user});
    }
});

//Validates user by checking if username exists in Users Collection and checks is password input is equal to user's password
app.post(`/M01087633/login`, (request, response) => {
    //Input of form {username: "xyz", password: "pass_!23"}
    const userLogin = request.body;
    const user = database.Find("Users", {username: userLogin.username});
    if (user !== undefined)
    {
        if (userLogin.password == user.password) 
        {
            request.session.loggedInUser = user.username;
            response.send({username: true, password: true});
        }
        else response.send({username: true, password: false});
    }
    else response.send({username: false, password: false});
});

//Checks if Logged In
app.get(`M01087633/login`, (request, response) => {
    if (!("loggedInUser" in request.session)) response.send({login: false});
    else response.send({login: true, loggedInUser: request.session.loggedInUser});
});


//Logout
app.delete(`M01087633/login`, (request, response) => {
    request.session.destroy(err => {
        if (err) response.send({error: JSON.stringify(err)});
        else response.send({login: false});
    });
});

//Social Networking

//Create Post
app.post("M01087633/contents", (request, response) => {
    const newPost = request.body;
    database.InsertOne("Posts", newPost);
    database.Update("Posts", {username: newPost.user}, `{$set: {posts: ${posts.push(newPost.postId)}}`);
    response.send({output: "Successfuly added"});
});

//Search Posts using Tags
app.get("M01087633/contents/*", (request, response) => {
    for(let key in request.query)
    {
        const queryPosts = database.Find("Posts", {key: request.query[key]});
        response.send({posts: queryPosts});
    }
});

//Follow Other User
app.post("M01087633/follow/*", (request, response) => {
    const path = request.path;
    const userToFollow = database.Find("Users", {username: path.substring(17)}); //Since path starts with M01087633/follow/ which is 17 characters long
    const loggedInUser = database.Find("Users", {username: request.session.loggedInUser});

    database.Update("Users", {username: userToFollow.username}, {$set: {followers: userToFollow.followers.push(loggedInUser)}});
    database.Update("Users", {username: loggedInUser.username}, {$set: {following: loggedInUser.following.push(userToFollow)}} );
});

//Unfollow a User
app.delete("M01087633/follow/*", (request, response) => {
    const path = request.path;
    const userToUnfollow = database.Find("Users", {username: path.substring(17)}); //Since path starts with M01087633/follow/ which is 17 characters long
    const loggedInUser = database.Find("Users", {username: request.session.loggedInUser});

    const newFollowers = userToUnfollow.followers.filter(username => username != loggedInUser.username);
    const newFollowing = loggedInUser.following.filter(username => username != userToUnfollow.username);
    database.Update("Users", {username: userToUnfollow.username}, `{$set: {followers: {${newFollowers} }}`);
    database.Update("Users", {username: loggedInUser.username}, `{$set: {following: {${newFollowing} }}`);
});

//Get For You Page
app.get("M01087633/foryou", (request, response) => {
    const forYouPosts = database.Find("Posts", {user: {$ne: request.session.loggedInUser}});
    response.send({posts: forYouPosts});
});

//Get Following Page (feed)
app.get("M01087633/feed", (request, response) => {
    const loggedInUser = database.Find("Users", {username: request.session.loggedInUser});
    const following = loggedInUser.following;
    const feedPosts = database.Find("Posts", {user: {$in: following}});
    response.send({posts: feedPosts});
});

app.listen(8080, () => {console.log("Listening on http://localhost:8080")});