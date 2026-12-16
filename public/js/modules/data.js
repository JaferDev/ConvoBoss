import { GetWebService } from "./storagehandler.js";

class User
{
    constructor(email, username, fullName, dob, password, pfp, gender)
    {
        this.email = email;
        this.username = username;
        this.fullName = fullName;
        this.dob = dob;
        this.password = password;
        this.pfp = pfp;
        this.gender = gender;
        this.followers = [];
        this.following = [];
        this.posts = [];
    }
}

class Post
{
    constructor(user, title, body, desc, datePosted, imgPath = "sprites/profile.png")
    {
        this.title = title;
        this.body = body;
        this.imgPath = imgPath;
        this.user = user
        this.desc = desc;
        this.datePosted = datePosted;
        this.likes = [];
        this.views = [];
        this.postID;
    }
}

export {User, Post};