/*
 *   Copyright (c) 2026 Thaddeus MW.
 *   
 */

interface IconEntry {
    icon: string;
    size?: string;
}

interface SocialEntry {
    gradient: GradientEntry;
    image: IconEntry;
    link: string;
    type: string;
}

interface SocialEntryList {
    [key: string]: SocialEntry;
}

interface GradientEntry {
    direction: string;
    colors: string[];
}

const Language_Icons: IconEntry[] = [
    { icon: '../icon/javascript.svg', size: '75%' },
    { icon: '../icon/typescript.svg', size: '75%' },
    { icon: '../icon/java.svg', size: '75%' },
    { icon: '../icon/lua.svg', size: '70%' },
    { icon: '../icon/python.svg', size: '75%' },
    { icon: '../icon/html.svg', size: '80%' },
    { icon: '../icon/css.svg', size: '80%' },
    { icon: '../icon/linux.ico', size: '76%' },
    { icon: '../icon/certification1.png', size: '88%' },
    { icon: '../icon/certification2.png', size: '88%' },
    { icon: '../icon/certification3.png', size: '88%' },
    { icon: '../icon/certification4.png', size: '88%' },
    { icon: '../icon/hood.webp', size: '70%' },
];

const OS_Icons: IconEntry[] = [
    { icon: '../icon/linux.ico' },
    { icon: '../icon/debian.svg' },
    { icon: '../icon/ubuntu.svg' },
    { icon: '../icon/kubuntu.svg' },
    { icon: '../icon/opensuse.svg' },
    { icon: '../icon/fedora.svg' },
    { icon: '../icon/kali.svg' },
];

const Social_Icons: SocialEntryList = {
    'cashapp': {
        gradient: { direction: 'to bottom right', colors: ['#0cdb62', '#046b23'] },
        image: { icon: '../icon/cashapp.svg', size: '58%' },
        link: 'https://cash.app/$thadreal',
        type: 'social',
    },
    'discord': {
        gradient: { direction: 'to bottom right', colors: ['#5975da', '#030d2f'] },
        image: { icon: '../icon/discord.svg', size: '85%' },
        link: 'https://discord.com/invite/p8ZZXZqnag',
        type: 'social',
    },
    'github': {
        gradient: { direction: 'to bottom right', colors: ['#15171a', '#2b2e31'] },
        image: { icon: '../icon/github.svg', size: '70%' },
        link: 'https://github.com/Korwith',
        type: 'social',
    },
    'instagram': {
        gradient: { direction: 'to bottom left', colors: ['#7455A2', '#EC287C', '#F07B2B', '#F1C65C'] },
        image: { icon: '../icon/instagram.svg', size: '73%' },
        link: 'https://www.instagram.com/thadcoolfr/',
        type: 'social',
    },
    /*
    'youtube': {
        gradient: { direction: 'to top left', colors: ['#ff2222', '#9c0000'] },
        image: { icon: '../icon/youtube.svg', size: '70%' },
        link: 'https://www.youtube.com/channel/not available',
        type: 'social',
    },
    */
    'monkeytype': {
        gradient: { direction: 'to bottom right', colors: ['#414141', '#272727'] },
        image: { icon: '../icon/monkeytype.svg', size: '80%' },
        link: 'https://monkeytype.com/profile/kircic',
        type: 'social',
    },
};
