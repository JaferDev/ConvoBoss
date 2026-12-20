import { FileUpload, PostWebService } from "./storagehandler.js";

class User
{
    /**
     * Creates a User object 
     * @param {string} email 
     * @param {string} username 
     * @param {string} fullName 
     * @param {string} dob 
     * @param {string} password 
     * @param {string} pfp 
     * @param {string} gender 
     */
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
    }
    /**
     * Takes a file input, and calls post web service /M01087633/users
     * @param {File} pfp 
     * @returns 
     */
    async AddToStorage(pfp)
    {   
        return await FileUpload(pfp.files[0]).then(fileName => { 
            this.pfp = fileName;
            return PostWebService("users", this, "output");
        });
    }   
}

class Post
{
    /**
     * Creates a Post Object
     * @param {string} user 
     * @param {string} title 
     * @param {string} body 
     * @param {string} desc 
     * @param {string} datePosted 
     */
    constructor(user, title, body, desc, datePosted)
    {
        this.title = title;
        this.body = body;
        this.imgPath;
        this.user = user
        this.desc = desc;
        this.datePosted = datePosted;
        this.likes = [];
        this.views = [];
        this.postID;
    }

    /**
     * Takes a file input, and calls post web service /M01087633/contents
     * @param {File} image 
     * @returns 
     */
    async AddToStorage(image)
    {   
        console.log(image.files[0]);
        return await FileUpload(image.files[0]).then(fileName => { 
            this.imgPath = fileName;
            return PostWebService("contents", this, "output");
        });
    } 
}

export {User, Post};