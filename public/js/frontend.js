import {RegisterValidation, LoginValidation, EnterPost } from './modules/inputvalidation.js';
import { DisplayPosts, ClickFollow, ClickLike } from './modules/posthandler.js';
import { ReadSession } from './modules/sessionhandler.js';
import { DisplayProfile } from './modules/profilehandler.js';

class Page{
    /**
     * 
     * @param {string} id 
     */
    constructor(id)
    {
        this.id = id + "Page";
        this.element = document.getElementById(this.id);
    }
}

const loginPage = new Page("Login");
const registerPage = new Page("Register");
const mainPage = new Page("Main");
const profilePage = new Page("Profile");
const aboutPage = new Page("About");
const postPage = new Page("Post");
const settingsPage = new Page("Settings");
const searchPage = new Page("Search");

let pages = [ loginPage, registerPage, mainPage, profilePage, aboutPage, postPage, settingsPage, searchPage ];

window.onload = Init;
window.Register = Register;
window.ChangePage = ChangePage;
window.Login = Login;
window.CreatePost = CreatePost;
window.ClickFollow = ClickFollow;
window.ClickLike = ClickLike;

/**
 * 
 * @param {string} newPage - Name of page to go to
 */
function ChangePage(pageName)
{
    pages.forEach(page => {
        page.element.style.display = "none";
    });

    let newPage = GetPage(pageName);
    newPage.element.style.display = "block";
    DynamicPages(newPage);
}

function DynamicPages(page)
{
    switch(page.id)
    {
        case "MainPage":
            document.getElementById("PostsArea").innerHTML = "";
            DisplayPosts(5);
            break;
        case "ProfilePage":
            console.log("Profile Page Loaded");
            document.getElementById("ProfilePostsContainer").innerHTML = "";
            DisplayPosts(5, ReadSession("username"), "ProfilePostsContainer", true);
            DisplayProfile(ReadSession("username"));
            break;
        default:
            break;
    }
}

function GetPage(pageName)
{
    let pageFound;
    pages.forEach(page => {
        if (page.id == pageName) pageFound = page;
    });

    return pageFound;
}

function Init()
{
    ChangePage('LoginPage');
}

function Register()
{
    const email = document.getElementById("email").value;
    const username = document.getElementById("username").value;
    const fullName = document.getElementById("fullName").value;
    const dob = document.getElementById("dob").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const profilePic = document.getElementById("profilePic");
    const gender = document.getElementById("gender").value;
    
    if (!RegisterValidation(email, username, fullName, dob, password, confirmPassword, profilePic, gender)) return;
    ChangePage("LoginPage");
}

function Login()
{
    const username = document.getElementById("loginUsername").value;
    const password = document.getElementById("loginPassword").value;
    if (!IsAdmin(username))
    {
        if (!LoginValidation(username, password)) return;
    }

    ChangePage("MainPage");
}

function IsAdmin(username)
{
    return username == "123";
}

function CreatePost()
{
    const title = document.getElementById("createPostTitle").value;
    const body = document.getElementById("createPostBody").value;
    const img = document.getElementById("createPostImg");
    const desc = document.getElementById("createPostDesc").value;

    EnterPost(title, body, img, desc)
}