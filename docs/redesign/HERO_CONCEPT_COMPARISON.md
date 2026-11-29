# Hero concept comparison — three original tree concepts, measured

Decision: **A "strata" is the shipped concept.** B "lattice" is a viable alternative (switchable with one constant). C "stroke" is documented and rejected. Nothing here copies the reference: the reference's subject (a tree), medium (hairline lines on black) and restraint (one accent) are matched; its geometry, composition and node placement are Quantiviq's own.

Switch: `SCENE_CONCEPT` in `src/components/living/LivingAnatomy.tsx` + re-run `python scripts/redesign/render_posters.py`.

## Verdict matrix

| Dimension (measured, 675×900, "brain" layer active) | A · strata | B · lattice | C · stroke | Reference (darkwoods.ai) |
| --- | ---: | ---: | ---: | ---: |
| Segments drawn | 17,472 | 402 | 1,788 | n/a |
| Pure-black pixels (<8) | 87.1 % | 93.4 % | 84.3 % | 94.5 % |
| Lit pixels (>20) | 7.93 % | 2.99 % | 8.16 % | 4.34 % |
| Mean luminance /255 | 12.7 | 7.9 | 18.8 | 4.52 |
| Saturated (>245) | 0.32 % | 0.03 % | 1.06 % | n/a |
| Sobel p95 (edge sharpness) | 51 | 2 | 67 | 43 |
| Chroma on lit pixels | 0.054 | 0.067 | 0.054 | n/a |
| 7 layer anchors on distinct tips | yes | yes (tier nodes) | no (line has no nodes) | 7 nodes |
| Reads as a living system (root → crown) | strong | medium (diagram-like) | weak | strong |
| Known artifacts | dense rim at the crown shoulders | filaments too faint at 1× DPR | rim artefacts, chords where the line doubles back | — |
| Verdict | **ship** | keep as alternative | reject | target only |

One-line takeaway: strata is the only concept that hits all three goals at once — organic silhouette, seven legible anchors, reference-grade restraint — at the cost of ~1.8× the reference's lit area.

```
lit pixels (>20)          mean luminance
A strata   ████████ 7.9%   ████████████▊ 12.7
B lattice  ███ 3.0%        ███████▊ 7.9
C stroke   ████████ 8.2%   ██████████████████▊ 18.8
reference  ████ 4.3%       ████▌ 4.5
```

## What each concept is

**A — strata (shipped).** A recursive dome-crown tree grown from one trunk: 3 limbs → 10 levels of branching, steered by a crown envelope with a centre pull so tips do not pile on the rim; branches that reach the ceiling stop instead of branching along it. Seven horizontal bands (equal tip counts) each expose one anchor tip; anchors alternate sides up the crown so the layer chips never collide. Roots fan out below ground level; pulses travel root → anchor on the band's longest chain.

**B — lattice.** A seven-tier directed network (1, 2, 4, 7, 11, 16, 22 nodes) with nearest-parent filaments, 22 % second-nearest cross-links. Precise and quiet, but reads as an architecture diagram, its filaments fall below the Sobel floor at 1× DPR, and its nodes are the only visual event.

**C — stroke.** One continuous line that draws the tree out and back. Poetic on paper; in practice the return pass creates chords across the crown, the rim accumulates brightness (1.06 % saturated, mean 18.8), and there are no nodes for the seven layers to anchor to.

## Evidence (ASCII raster of the real renders, 56 columns)

<details>
<summary>A · strata</summary>

```
                     .::::::=:...                       
                  -+*#++=-----:-==--:                   
               -=+-=--:::.......:..:---.                
             :+=::. ....    :.........:-:.              
           .-::....  ..         . .  ..:.:.             
         .::..  :.    .:.      .  ...  .:--::.         
         ::..   .      . .   ..    ..    ..:::.        
         ...:   .         . ..      .   ..  ...        
                 .         .         .        . .      
                  .        :         .         .       
                    :      :        ..          .      
                     :     :      ..                    
                      :    :    ..                       
                       ..  :  .:                        
                        .:...:                          
                          =:                            
                          .:                            
                           -                             
                           =                             
                           =                             
                           -.                            
                           ::                            
                           :-                            
                           :-                            
                           :-                            
                           :-                            
                           --                            
                         :----.                          
                      .:-.    .::                       
                     ..                                 
```
</details>

<details>
<summary>B · lattice</summary>

```
              ..        .           .                    
       .        .       .     .  .  .   . .     .       
       .        .  :    .    :  .   .         ..        
        :    .  .  :  .      .  .   .  :   .  :         
         .  ..  .  .  ..  .  .  .   .    . .            
          . ..  .  .   .  .  .   : .  .  .              
           ...  .  .  ..     .   :       ..             
            :.  . :   : .  :  :  -   .    -             
            :.  ..:  -  -  .. :  :   : : ..             
              .  :: .:  -   . . .    : :..              
                .- :-   -   .  ::    :::.               
                 :.-=   -  .   =     :=                 
                ..  :   .  ..  -  .  .                   
                   ..    .  .  .  .                     
                    .    .   .    . .                   
                    .   .-   ..   ..                    
                    .    .   :    :                     
                     .   .   .  .                       
                      .  .   .:                         
                       ... .. .                         
                         -    .                          
                         .    ..                        
                          .  .                           
                          .  .                           
                           .:                            
                           .:                            
```
</details>

<details>
<summary>C · stroke</summary>

```
                       ::-==.--.-: :-.:....             
                      ..-.:=..:: :.::..-...   .         
             .  -.  ..: - ::  -  .. .:::= :.   .    .   
        .   .:..:--....:=+:...-..-.==:-=+--..  .    .   
         .-:  -  . ..:: :+=:-.-=+=..::==-==:.:   .:   : 
      . .===..-:     :+.*  =+=+==+..--* .*++*.   =   ...
       . -=+:   ::::-.=*-=--:=:. +=:  =:##%%=-:  =      
       ..:.+:..      ::.-.. :.  ::-...--=-:-:  ::       
        .:. :.      :    -. - .:  .  ::...  .::         
       .::  .-      -     ..-:    ..:  .:....           
     .  +==:. ...   :      :-     .+...                  
     . - . :     ..:.      .:    ::                     
      =-.  :   ....:-.     .:   -.                      
     ..-::::-::      .::   .: .-                        
     .:..  .            :: .:::                         
     .:                   :=+.                           
                           :=                            
                           :=                            
                           :=                            
                           :-                            
                           --                            
                           --                            
                           --                            
                           --                            
                           --                            
                           --                            
                           --                            
```
</details>

## Not known

- How the three concepts read on a real OLED panel at 2× DPR — the Sobel and lit-area numbers come from SwiftShader at 1× DPR; the renderer clamps DPR at 2 and widths scale with `uRes`.
- The owner's aesthetic preference between A and B; the switch is a one-line change plus a poster re-render (~40 s).
