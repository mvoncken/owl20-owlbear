# Owl2-owlbear

View rolls from dndbeyond in owlbear!

This project depends on the Owl20 browser extension to function [https://github.com/uberdragon/owl20] We collaborate on this.


## Developers
It's a major goal to make the code as simple and readable as possible, reduce compexity to make it easy to read, edit and contribute.
No need for frameworks with less than 200 lines of code (owl20.js).

## Users

Follow the player setup at [https://owl20.uberdragon.org/player-setup.html]

## DM

Follow the instructions on adding a custom extension : [https://extensions.owlbear.rodeo/guide]
For the first step you copy this url [https://owl20.FriendlyMimic.com/manifest.json]

### Developers

Local development

* Install Beyond20 browser extension
* Whitelist [https://www.owlbear.com/*] in Beyond20 browser extension
* Install Owl20 browser extension
* `npm run dev`
* add [http://localhost:5173/manifest.json] as an owlbear extension.

### Control

This project is marked as `ℹ️owl20-owlbear`

```mermaid
graph TD
    beyond20[Beyond20 browser-ext]-->dndbeyond.com
    beyond20-->owlbear.com
    owl20[⭐Owl20 browser-ext]-->owlbear.com
    owl20-->owl20-owlbear

    subgraph owlbear.com
        subgraph iframe[iframe Sandbox]
            owl20-owlbear[ℹ️owl20-owlbear]
        end    
    end
```

### Data Flow

```mermaid
graph TD
  mouse-click-->beyond20-internal-event-->DOM-event-->Transform-->window.postMessage-->OBR.broadcast-->Display


    subgraph owlbear.com
        DOM-event
 subgraph iframe-sandbox[iframe Sandbox]

        subgraph owl20-owlbear[ℹ️owl20-owlbear]

            window.postMessage
            OBR.broadcast
            Display[Display to all members in the room]
        end    
    end    
end
    subgraph dndbeyond.com
        mouse-click
    end    

    subgraph beyond20[Beyond20 browser-ext]
        beyond20-internal-event
    end   

    subgraph owl20[⭐Owl20 Browser-ext]
        Transform[Copy DOM event to window.PostMessage]
    end    

```








