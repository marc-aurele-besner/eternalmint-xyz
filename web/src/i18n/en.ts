/**
 * Every text of the interface. `fr.ts` and `es.ts` have the same shape, so a
 * missing translation is a type error. `{name}` marks a value filled in later.
 *
 * `ui` is what components in the browser need, and is sent to them. Everything
 * else is only read on the server.
 */
export const en = {
  ui: {
    nav: {
      primary: "Primary",
      home: "Eternal Mint, home",
      skip: "Skip to content",
      create: "Create",
      explore: "Explore",
      mine: "My NFTs",
      how: "How it works",
      guide: "Guide",
      why: "Why it lasts",
    },
    wallet: {
      connect: "Connect wallet",
      connectShort: "Connect",
      account: "Wallet {address}",
      looking: "Looking for your wallet…",
    },
    prefs: {
      language: "Language",
      theme: "Theme",
      light: "Light",
      dark: "Dark",
      system: "System",
    },
    copies: { one: "{n} copy", other: "{n} copies" },
    count: { one: "{n} NFT", other: "{n} NFTs" },
    clipboard: {
      copy: "Copy",
      label: "Copy: {what}",
      done: "Copied",
      blocked: "Blocked",
    },
    art: {
      play: "Play animation",
      stop: "Stop the animation",
      loading: "Loading the animation, this can take a minute…",
      failed: "It did not load. Try again",
    },
    form: {
      title: "Create an NFT",
      choose: "Choose a picture",
      drop: "or drop it here, up to {size} MB",
      release: "Let go to add it",
      change: "Change picture",
      picture: "Your picture, {file}",
      name: "Name",
      description: "Description (optional)",
      descriptionShort: "Description",
      copies: "Copies",
      link: "Link (optional)",
      permanent: "Permanent: you cannot edit or delete it later.",
      submit: "Create NFT",
      connect: "Connect wallet to create",
      busy: "Creating…",
      preview: "What people will see",
      previewEmpty: "Your picture shows here",
      errors: {
        picture: "Choose a picture first.",
        name: "Give it a name.",
        supply: "Enter a whole number, 1 or more.",
        link: "Enter a full address that starts with https://",
        type: "Only JPEG, PNG, GIF, WEBP files are accepted.",
        size: "File is larger than {size} MB.",
        many: "Choose one picture at a time.",
        unreadable: "Your browser could not open that file. Try another.",
      },
    },
    stages: {
      picture: "Storing your picture",
      metadata: "Storing its details",
      token: "Creating the NFT",
      done: "done",
    },
    failure: {
      unfinished: "It did not finish.",
      tooLarge: "The picture is too large for our server.",
      refused: "Our server did not accept these details.",
      kept: "Your picture and details are still here.",
      check: "Check {link} first, then try again.",
    },
    created: {
      title: "{name} is created",
      one: "The only copy is in your wallet.",
      other: "{copies} are in your wallet.",
      see: "See its page",
      again: "Create another",
      transaction: "Transaction",
      image: "Image CID",
      metadata: "Metadata CID",
    },
    tools: {
      search: "Search",
      placeholder: "Name, creator or token ID",
      kind: "Kind",
      all: "All",
      still: "Still",
      animated: "Animated",
      sort: "Sort",
      newest: "Newest first",
      oldest: "Oldest first",
      rarest: "Fewest copies",
      name: "Name",
      none: "Nothing matches",
      noneFor: "No NFT fits “{query}”.",
      noneFilter: "No NFT fits that filter.",
      clear: "Clear search",
    },
    mine: {
      connectTitle: "Connect to see your NFTs",
      connectText:
        "Your wallet address is how we know which NFTs are yours. Connecting does not cost anything or move anything.",
      emptyTitle: "You do not have any NFTs here yet",
      emptyText: "Pick a picture, give it a name, and it will show up here.",
      emptyAction: "Create your first",
      loading: "Loading your NFTs",
      failed: "Your NFTs did not load",
      retry: "Try again",
      hold: "You hold {copies}",
      createdOn: "created {date}",
    },
    transfer: {
      action: "Transfer",
      label: "Transfer {name}",
      none: "None left",
      token: "Token {id}",
      to: "Send to",
      toHint: "A wallet address: 0x and 40 characters",
      toError: "That is not a wallet address. It needs 0x and 40 characters.",
      amount: "How many",
      amountHint: "Up to {n}",
      amountError: "Enter a number from 1 to {n}.",
      warning: "Transfers cannot be undone.",
      confirm: "Confirm in your wallet…",
      busy: "Transferring…",
      cancel: "Cancel",
      close: "Close",
      sent: "Sent.",
      sentText: "{copies} to {address}.",
      view: "View transaction",
      failed: "The transfer was not sent. Nothing left your wallet.",
      unconfirmed:
        "We could not confirm the transfer. Look at the transaction before you try again.",
    },
    unavailable: {
      text: "Neither our index nor the network is answering. The NFTs themselves are safe: they are on the chain, and only our view of them is missing.",
      contract: "See the contract",
    },
    missing: {
      title: "There is no page here",
      text: "If you followed a link to an NFT, check the ID. It has to match exactly.",
      browse: "See all NFTs",
      home: "Go home",
    },
    demo: {
      picture: "A tiny picture of an hourglass",
      title: "Try it: change one pixel",
      text: "This tiny picture has an address too. Change a single pixel and look at what happens to it.",
      address: "Its address",
      original: "This is the original.",
      changed:
        "One pixel is different, and it is a completely different address.",
      change: "Change one pixel",
      restore: "Put it back",
      note: "A simplified demo. The network uses the same idea on the whole file.",
    },
  },

  meta: {
    home: {
      title: "Eternal Mint: turn a picture into an NFT that lasts",
      description:
        "Upload a picture, give it a name, and get an NFT that is stored for good on the Autonomys network.",
    },
    create: {
      title: "Create an NFT",
      description:
        "Upload a picture, give it a name, and get an NFT that is stored for good on the Autonomys network.",
    },
    browse: {
      title: "Explore NFTs",
      description:
        "Every NFT made with Eternal Mint, newest first. Open one to see how it is kept on the Autonomys network.",
    },
    mine: {
      title: "My NFTs",
      description: "The NFTs your wallet made or holds on Eternal Mint.",
    },
    how: {
      title: "How it works",
      description:
        "What you need to create an NFT with Eternal Mint, answers to common questions, and the network behind it.",
    },
    why: {
      title: "What makes an NFT eternal",
      description:
        "Why a picture stored on the Autonomys network stays, what that does not cover, and how to check it yourself.",
    },
    nft: "{name}: an NFT made with Eternal Mint, kept by the Autonomys network.",
  },

  home: {
    title: "Turn a picture into an NFT that lasts",
    lead: "It is stored on the Autonomys network, not on our server.",
    feed: "Made with Eternal Mint",
    all: "See all {n}",
    questions: "Common questions",
    allQuestions: "All questions",
    failed: "The list did not load",
    emptyTitle: "No NFTs yet",
    emptyText: "The first one made here will show up here.",
  },

  tips: {
    title: "Good to know",
    items: [
      "Anyone can see what you create.",
      "It cannot be edited or deleted.",
      "Only use pictures you have the right to use.",
      "The NFT goes to the wallet you connect.",
    ],
  },

  explore: {
    title: "Explore",
    lead: "Every NFT made here, newest first. Open one to see how it is kept.",
  },

  mineHelp: {
    title: "What you can do with them",
    items: [
      {
        title: "Send copies",
        text: "Choose Transfer and paste a wallet address. You can send some and keep the rest.",
      },
      {
        title: "Show them",
        text: "Every NFT has its own page. Copy the link and share it with anyone.",
      },
      {
        title: "Do nothing",
        text: "They stay in your wallet. You do not have to renew or pay for anything.",
      },
    ],
  },

  nft: {
    failed: "This NFT did not load",
    tokenId: "Token ID",
    creator: "Created by",
    copies: "Copies",
    created: "Created on",
    block: "Block",
    transaction: "Transaction",
    image: "Image",
    metadata: "Metadata",
    visit: "Visit {host}",
    more: "More NFTs",
    previous: "Previous",
    next: "Next",
    all: "All NFTs",
    keptTitle: "How this one is kept",
    keptText:
      "These three things live on the network, not on our site. Nobody can change them, including us.",
  },

  kept: {
    picture: "The picture",
    openPicture: "Open it on the network",
    details: "Its details",
    openDetails: "Open the file",
    record: "The record",
    openRecord: "Open the contract",
  },

  how: {
    title: "How it works",
    steps: [
      {
        title: "Upload a picture",
        text: "Any JPEG, PNG, GIF or WebP up to 20 MB.",
      },
      {
        title: "It is stored for good",
        text: "The picture and its details go to the Autonomys network. Its address is made from the file itself, so it cannot be swapped later.",
      },
      {
        title: "The NFT is yours",
        text: "The token goes straight to your wallet. Keep it, or send copies to other people.",
      },
    ],
    needsTitle: "What you need",
    needs: [
      {
        title: "A picture",
        text: "A photo, a drawing or a short animation. Square ones look best in the gallery.",
      },
      {
        title: "A wallet",
        text: "MetaMask, Rainbow, Base Account or any app that works with WalletConnect. It is free to set up.",
      },
      {
        title: "Two minutes",
        text: "Give it a name, choose how many copies, and check it once more. You cannot edit it later.",
      },
    ],
    wordsTitle: "Words you will see",
    words: [
      {
        title: "Wallet",
        text: "An app that holds your NFTs and signs for you. Only you have the key.",
      },
      {
        title: "NFT",
        text: "A public record that says who owns a copy of something.",
      },
      {
        title: "Copies",
        text: "How many people can own the same NFT at once.",
      },
      {
        title: "Contract",
        text: "The small program that keeps the records. Its rules are public.",
      },
      {
        title: "CID",
        text: "The address of a file, worked out from the file itself.",
      },
      {
        title: "Farmer",
        text: "Someone who lends disk space to the network and is paid for it.",
      },
      {
        title: "Gateway",
        text: "A website that fetches files from the network for your browser.",
      },
      {
        title: "Test network",
        text: "A place to try things out before they move to the main network.",
      },
    ],
    networkTitle: "Network details",
    network: "Network",
    testNetwork: "{name} (test network)",
    chainId: "Chain ID",
    standard: "Token standard",
    contract: "Contract",
    storage: "Storage",
    pictures: "Pictures",
    picturesValue: "JPEG, PNG, GIF or WebP, up to 20 MB",
    source: "Source",
    sourceValue: "MIT licensed, on GitHub",
  },

  faq: {
    creating: "Creating",
    keeping: "Keeping",
    owning: "Owning and sending",
    start: {
      title: "What do I need to start?",
      text: "A picture and a wallet. A wallet is a free app, such as MetaMask or Rainbow, that holds your NFTs. You do not need to buy anything first.",
    },
    pictures: {
      title: "Which pictures can I use?",
      text: "JPEG, PNG, GIF or WebP, up to 20 MB. Only upload pictures you made or have permission to use.",
    },
    copies: {
      title: "How many copies should I make?",
      text: "One, if you want a one-of-a-kind piece. More, if you want to give the same NFT to several people. You choose the number once and it stays fixed.",
    },
    change: {
      title: "Can I change or delete an NFT later?",
      text: "No. That is the point of it: nobody can, including us. Check the spelling before you create it.",
    },
    eternal: {
      title: "What makes it eternal?",
      text: "The picture is spread across a network whose computers are paid to keep it, and the record of who owns it sits in a contract nobody can edit.",
    },
    closes: {
      title: "What happens if Eternal Mint closes?",
      text: "Your NFT stays in your wallet, and the picture stays on the network. Some wallet apps look up the picture through our site, so they may stop showing it, but its address stays written in the contract for anyone to use.",
    },
    private: {
      title: "Is my picture private?",
      text: "No. Anyone can see it, and it cannot be taken down. Do not upload anything private.",
    },
    computer: {
      title: "Do I need to run my own computer for this?",
      text: "No. The network does the storing. You only need a browser and a wallet.",
    },
    send: {
      title: "How do I send one to someone?",
      text: "Open My NFTs, choose Transfer and paste their wallet address. Check it twice, because a transfer cannot be undone. Your wallet pays a small network fee.",
    },
    sell: {
      title: "Can I sell my NFTs?",
      text: "Eternal Mint has no shop. The NFTs use a common format, ERC-1155, that other apps can read.",
    },
    copyright: {
      title: "Does an NFT give me the copyright?",
      text: "Not by itself. Creating or receiving an NFT does not change who holds the rights to the picture.",
    },
    network: {
      title: "Which network is this?",
      test: "Chronos, the Autonomys test network. The code is open, so anyone can check how it works.",
      main: "The Autonomys main network. The code is open, so anyone can check how it works.",
    },
  },

  ideas: {
    title: "Ideas for your first one",
    thanks: {
      title: "Thank the people who helped",
      text: "Ten copies made to honour the first contributors to a project.",
    },
    event: {
      title: "Remember an event",
      text: "A keepsake for everyone who joins a regular developer call.",
    },
    launch: {
      title: "Mark a launch",
      text: "A hundred copies to celebrate the day a new network opened.",
    },
  },

  why: {
    teaserTitle: "What makes it eternal",
    teaserText:
      "An NFT is a picture and a record of who owns it. Here, a whole network looks after both.",
    teaserAction: "See why it lasts",
    title: "What makes an NFT eternal",
    lead: "An NFT is two things: a picture, and a record of who owns it. Often only the record is looked after, and the picture disappears when a website closes. Here a network keeps both, so neither depends on one company, ours included.",
    teaser: [
      {
        title: "Kept by many computers",
        text: "It is cut into pieces and spread across a network, not left on one server.",
      },
      {
        title: "Someone is paid to keep it",
        text: "Computers earn rewards for proving they still have their pieces.",
      },
      {
        title: "It cannot be swapped",
        text: "Its address is made from the picture itself.",
      },
      {
        title: "It cannot be edited",
        text: "The contract has no way to change or delete a record, not even for us.",
      },
    ],
    reasons: [
      {
        title: "It is kept by many computers",
        text: "Your picture becomes part of the Autonomys network’s own history. That history is cut into pieces and spread across computers run by people called farmers. No single one of them has to stay online.",
      },
      {
        title: "Losing some of them is fine",
        text: "For every piece, the network makes a spare. Half of all the pieces are enough to rebuild the whole, so computers can come and go without your picture going with them.",
      },
      {
        title: "Keeping it is paid work",
        text: "Farmers earn rewards by proving, over and over, that they still hold their pieces. The more they keep, the better their chances. You do not pay a yearly bill for it.",
      },
      {
        title: "The picture cannot be swapped",
        text: "The address of your picture is worked out from the picture itself. Change one pixel and you get a different address, so nobody can quietly put another picture in its place.",
      },
      {
        title: "The record cannot be edited",
        text: "The contract writes down the address, the creator and the number of copies once. It has no button to change or delete them, not even for us.",
      },
    ],
    versusTitle: "How it compares",
    versusColumns: ["Picture on a website", "Picture on IPFS", "Eternal Mint"],
    versus: [
      {
        title: "Where the picture is",
        cells: [
          "On one company’s server",
          "On computers that choose to keep it",
          "Spread across the network",
        ],
      },
      {
        title: "Who keeps it there",
        cells: [
          "Whoever pays the hosting bill",
          "Whoever keeps it pinned",
          "Farmers, who are paid to prove it",
        ],
      },
      { title: "Can it be swapped?", cells: ["Yes, at any time", "No", "No"] },
      {
        title: "If the company closes",
        cells: [
          "The picture is gone",
          "Gone, unless someone else pinned it",
          "The picture stays",
        ],
      },
    ],
    limitsTitle: "What eternal does not cover",
    limitsLead: "Better to know this before you start.",
    testLimit: {
      title: "This is a test network",
      text: "Eternal Mint runs on Chronos today, which is a test network. Test networks can be replaced. Treat what you make here as a trial run until the site moves to the main network.",
    },
    limits: [
      {
        title: "Your key is yours alone",
        text: "If you lose the recovery phrase of your wallet, your NFTs still exist, but nobody can move them. Not us, not anyone.",
      },
      {
        title: "Public means public",
        text: "What is kept for good cannot be taken back. Never upload something you may want to remove.",
      },
      {
        title: "Our website is only a door",
        text: "This site could go offline one day. The pictures and the records do not live here, so they would remain.",
      },
    ],
    checkTitle: "Check it yourself",
    checkLead:
      "You do not have to take our word for it. This is a real NFT made here.",
    endTitle: "Have a picture in mind?",
    endTest: "Try it on the test network. It is free.",
    endMain: "Creating it is free. You only need a wallet.",
    endAction: "Create an NFT",
  },

  footer: {
    about: "Turn a picture into an NFT, kept by the Autonomys network.",
    pages: "Pages",
    guide: "Guide",
    follow: "Follow",
    source: "Source code",
    made: "Made with",
    love: "love",
    by: "by Marc-Aurèle",
  },
};

export type Messages = typeof en;
export type UiMessages = Messages["ui"];
