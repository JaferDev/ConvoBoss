import dotenv from 'dotenv';
import express from 'express';
import expressSession from 'express-session';
import bodyParser from 'body-parser';
import fileUpload from 'express-fileupload';
import axios from 'axios';
import { v4 } from 'uuid';
import { Database } from './databasehandler.js';

//Get secret API keys and database username and password
dotenv.config();
const app = express();
const database = new Database(process.env.DB_USER, process.env.DB_PASSWORD, "ConvoBoss");

app.use(express.static("public")); //Display static page
app.use(bodyParser.json()); //Get JSON data from public js files in POST
app.use(fileUpload()); //Upload files into /public/uploads
app.use(
    expressSession({
        secret: "123",
        cookie: {maxAge: 3600000},
        resave: false,
        saveUninitialized: true
    })
); //Express session

//Data received will be verified so no need for extra verification of null values or mismatched data types

//Registration of user
app.post(`/M01087633/users`, (request, response) => {
    const userData = request.body;  
    database.InsertOne("Users", userData);
    response.send({output: "User registered succesfully"});
});

//Search for one user using query M01087633/users/q?username=j4hussain1
app.get("/M01087633/users/*", (request, response) => {
    for (let key in request.query)
    {
        let query;
        if (key == "username") query = {username: request.query[key]}; //Find exact username
        else query = {username: {$regex: request.query[key]}}; //Use regex to find users with substring
        database.Find("Users", query).then(x => {
            if (x === undefined || x.length == 0) response.send({error: true});
            else response.send({users: x, error: false});
        });
    }
});

//Validates user by checking if username exists in Users Collection and checks is password input is equal to user's password
app.post(`/M01087633/login`, (request, response) => {
    //Input of form {username: "xyz"}
    const userLogin = request.body;
    let user;
    
    database.Find("Users", {username: userLogin.username}).then(x => {
        user = x[0]; 
        if (user !== undefined)
        {
            console.log(user.username);
            request.session.username = user.username;
            request.session.save();
            response.send({username: request.session.username});
            console.log("Post Session: ", request.session);
        }
        else response.send({username: false});
    });
});

//Checks if Logged In
app.get(`/M01087633/login`, (request, response) => {
    console.log("GET", request.session);
    if (!("username" in request.session)) response.send({login: false});
    else response.send({login: true, username: request.session.username});
}); 

//Logout
app.delete(`/M01087633/login`, (request, response) => {
    console.log("Before Logout", request.session);
    request.session.destroy(err => {
        if (err) response.send({error: JSON.stringify(err)});
        else response.send({login: false});
    });
    console.log(request.session);
});

//Social Networking

//Create Post
app.post("/M01087633/contents", (request, response) => {
    //if (!request.session.username) {console.log(request.session);response.send({loggedIn: false}); return;}
    const newPost = request.body;
    database.Find("Posts").then(posts => {
        newPost.postID = 10000 + posts.length;
        database.InsertOne("Posts", newPost)
        response.send({output: "Successfuly added"});
    });
});

//Search Posts using Tags (e.g. /M01087633/contents/q?postID=10004)
app.get("/M01087633/contents/*", (request, response) => {
    //if (!request.session.username) {response.send({loggedIn: false}); return;}
    for(let key in request.query)
    {
        let postQuery;
        if (key == "user") postQuery = {user: request.query[key]}; //If searching by user
        else postQuery = {postID: Number(request.query[key])}; //If searching by postID

        database.Find("Posts", postQuery).then(queryPosts => {
            console.log(queryPosts);
            if (queryPosts === undefined || queryPosts.length == 0) response.send({error: true});
            else response.send({contents: queryPosts, error: false}); 
        });
    }
});

//Follow Other User
app.post("/M01087633/follow", (request, response) => {
    //if (!request.session.username) {response.send({loggedIn: false}); return;}
    //body = {user: loggedInUser, postUsername: username}
    const body = request.body;

    const loggedInUser = body.user;
    const postUser = body.postUserObj;

    loggedInUser.following.push(postUser.username);
    postUser.followers.push(loggedInUser.username);

    database.Update("Users", {username: loggedInUser.username}, {$set: {following: loggedInUser.following}});
    database.Update("Users", {username: postUser.username}, {$set: {followers: postUser.followers}});

    response.send({output: "Followed User"});
});

//Unfollow a User
app.delete("/M01087633/follow", (request, response) => {
    //if (!request.session.username) {response.send({loggedIn: false}); return;}
    //body = {user: loggedInUser, postUsername: username}
    const body = request.body;

    const loggedInUser = body.user;
    const postUser = body.postUserObj;

    const newFollowing = loggedInUser.following.filter(user => user != postUser.username);
    const newFollowers = postUser.followers.filter(user => user != loggedInUser.username);

    database.Update("Users", {username: loggedInUser.username}, {$set: {following: newFollowing}});
    database.Update("Users", {username: postUser.username}, {$set: {followers: newFollowers}});
    
    response.send({output: "Unfollowed User"});
});
    
// Like or unlike post (/M01087633/like)
app.post("/M01087633/like", (request, response) => {
    //if (!request.session.username) {response.send({loggedIn: false}); return;}
    const likedPostID = request.body.id;
    database.Find("Posts", {postID: likedPostID}).then(posts => {
        const post = posts[0];
        if (post.likes.includes(request.session.username)) {
            response.send({liked: false})
            post.likes = post.likes.filter(username => username != request.session.username);
        }
        else {
            response.send({liked: true})
            post.likes.push(request.session.username);
        }
        database.Update("Posts", {postID: likedPostID}, {$set: {likes: post.likes}});
    });
})

///To get if post is liked: M01087633/like/q?postID=10001
app.get("/M01087633/like/*", (request, response) => {
    //if (!request.session.username) {response.send({loggedIn: false}); return;}
    for (let key in request.query)
    {
        database.Find("Posts", request.query).then(post => {
            if (post.likes.includes(request.session.username))  
                response.send({liked: true});
            else response.send({liked: false});
        });
    }
});

//Get For You Page
app.get("/M01087633/foryou", (request, response) => {
    //if (!request.session.username) {response.send({loggedIn: false}); return;}
    let forYouPosts;
    database.Find("Posts", {user: {$ne: request.session.username}}).then(forYouPosts => {
         response.send({posts: forYouPosts});
    });
});

app.post("/M01087633/view", (request, response) => {
    //if (!request.session.username) {response.send({loggedIn: false}); return;}
    //{postID: 10002} (example)
    const body = request.body;
    database.Update("Posts", body, {$push: {views: request.session.username}});
    response.send({output: "Viewed"});
});

//Get Following Page (feed)
app.get("/M01087633/feed", (request, response) => {
    //if (!request.session.username) {response.send({loggedIn: false}); return;}
    database.Find("Users", {username: request.session.username}).then(users => {
        const loggedInUser = users[0];
        const following = loggedInUser.following;
        database.Find("Posts", {user: {$in: following}}).then(feedPosts => { 
            response.send({posts: feedPosts});
        });
    });
});

app.get("/M01087633/followers", (request, response) => {
    //if (!request.session.username) {response.send({loggedIn: false}); return;}
    database.Find("Users", {username: request.session.username}).then(users => {
        console.log(request.session.username);
        const loggedInUser = users[0];
        const followers = loggedInUser.followers;
        database.Find("Posts", {user: {$in: followers}}).then(feedPosts => { 
            response.send({posts: feedPosts});
        });
    });
});

//Uploads a file into /public/uploads
app.post("/M01087633/upload", (request, response) => {
    //Assigns request.files.fileUpload to {}
    const uploadFile = Object.assign({}, request.files)["fileUpload"];
    console.log("UPLOADED FILE", uploadFile);
    if (uploadFile === undefined) {response.send({fileName: ""}); return;}

    const uniqueName = v4() + uploadFile.name.substring(uploadFile.name.indexOf('.'), uploadFile.name.length);
    console.log("NEW NAME: ", uniqueName);
    uploadFile.mv('./public/uploads/' + uniqueName, (err) => {
        if (err) response.send({error: true});
        else response.send({error: false, fileName: uniqueName});
    });
});

//API and AI Integration

//Generates summary
app.post("/M01087633/summary", async (request, response) => {
    //if (!request.session.username) {response.send({loggedIn: false}); return;}
    //{text: (postTitle + \n + postBody + \n + postDesc)}
    const body = request.body;

    try{
        const interaction = await axios.post(
            "https://api.groq.com/openai/v1/responses",
            {
                "model": "openai/gpt-oss-120b",
                "input": `Generate a very brief summary for a post in my social networking website in less than 50 words: ${body.text}`
            }, 
            {
                headers: {
                    Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }        
        )

        const output = interaction.data.output[1].content[0].text;
        if (output === undefined) response.send({body: "ERROR"});
        else response.send({body: output});
    }
    catch(err){console.log("Summarisation Error: ", err);}
});

//Generates summary
app.post("/M01087633/chatbot", async (request, response) => {
    //if (!request.session.username) {response.send({loggedIn: false}); return;}
    //{prompt: "Tell me about smthn"}
    const body = request.body;
    console.log(body);
    try{
        const interaction = await axios.post(
            "https://api.groq.com/openai/v1/responses",
            {
                "model": "openai/gpt-oss-120b",
                "input": `${body.prompt}. Answer within 100 words. Reply in HTML markdown form. Do not use asterisks or dashes. Output will contain only the html markdown code and nothing else`
            }, 
            {
                headers: {
                    Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                }
            }        

        )

        const output = interaction.data.output[1].content[0].text;
        if (output === undefined) response.send({body: "ERROR"});
        else response.send({body: output});
    }
    catch(err){console.log("Chatbot Error: ", err);}
});

app.get("/M01087633/searchgame/*", async (request, response) => {
    //if (!request.session.username) {response.send({loggedIn: false}); return;}
    // games?query=game+name
    const url = `https://api.gamebrain.co/v1/games?query=${request.query.query}&sort=computed_rating&sort-order=desc`;
    console.log(url);
    try{
        const output = await axios.get(url, {
            headers: {'x-api-key': process.env.GAMEBRAIN_API_KEY} 
        });
        response.send({output: output.data.results});
    }
    catch(err) {console.log("SearchGame Error", err);}
});

app.get("/M01087633/searchcard/*", async(request, response) => {
    //if (!request.session.username) {response.send({loggedIn: false}); return;}
    //query = q?pokemon=charizard
    const limit = 1;
    const url = `https://cardtrack.com/api/v1/cards?q=${request.query.pokemon}&limit=${limit}`;

    try{
        const output = await axios.get(url, {
            headers: {Authorization: `Bearer ${process.env.CARDTRACKER_API_KEY}`}
        });
        console.log(output.data);
        response.send({"output": output.data.cards});
    }
    catch(err) {console.log("Search Card Error: ", err);}
});

app.listen(8080, () => {console.log("Listening on http://localhost:8080")});