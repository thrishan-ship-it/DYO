import { Locator, Page, expect } from '@playwright/test';

export class LoginPage {
    readonly page: Page;
    readonly usernameInput: Locator;
    readonly passwordInput: Locator;
    readonly signInButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.usernameInput = page.locator('#SignInInfo_UserName');
        this.passwordInput = page.locator('#SignInInfo_Password');
        this.signInButton = page.locator('#userNamePasswordSignInButton'); 
    }
    
    // Method to navigate to the login page (URL provided in the test file)
    async navigate(loginUrl: string) {
        await this.page.goto(loginUrl);
    }

    async signIn(username: string, password: string) {
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.signInButton.click();
    }
}
