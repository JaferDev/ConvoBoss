import { FileUpload, PostWebService } from "./storagehandler.js";

class User
{
    constructor(email, username, fullName, dob, password, pfp, gender)
    {
        this.email = email;
        this.username = username;
        this.fullName = fullName;
        this.dob = dob;
        this.password = password;
        this.pfp;
        this.gender = gender;
        this.followers = [];
        this.following = [];
        this.posts = [];
        console.log(this.pfp);
    }

    async AddToStorage(pfp)
    {   
        console.log(pfp.files[0]);
        return await FileUpload(pfp.files[0]).then(fileName => {
            console.log(fileName);  
            this.pfp = fileName;
            console.log(this);
            return PostWebService("users", this, "output");
        });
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