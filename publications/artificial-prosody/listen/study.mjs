// Fixed Organism procedural score; only the final word's duration and ending pitch are manipulated.
const baseline = {
  "schema": "organism.score.v1",
  "name": "Calling — baseline",
  "bpm": 180,
  "notes": [
    {
      "start": 0,
      "end": 0.75,
      "pitch": 57,
      "vowel": "AH",
      "curves": {
        "pitch": [
          {
            "x": 0,
            "y": -17.5
          },
          {
            "x": 0.38,
            "y": 12.5
          },
          {
            "x": 1,
            "y": -7.5
          }
        ],
        "volume": [
          {
            "x": 0,
            "y": 0.559
          },
          {
            "x": 0.25,
            "y": 0.86
          },
          {
            "x": 0.8,
            "y": 0.7568
          },
          {
            "x": 1,
            "y": 0.559
          }
        ],
        "breath": [
          {
            "x": 0,
            "y": 0.5
          },
          {
            "x": 1,
            "y": 0.5
          }
        ]
      }
    },
    {
      "start": 0.75,
      "end": 1.5,
      "pitch": 57,
      "vowel": "OO",
      "curves": {
        "pitch": [
          {
            "x": 0,
            "y": -17.5
          },
          {
            "x": 0.38,
            "y": 12.5
          },
          {
            "x": 1,
            "y": -7.5
          }
        ],
        "volume": [
          {
            "x": 0,
            "y": 0.559
          },
          {
            "x": 0.25,
            "y": 0.86
          },
          {
            "x": 0.8,
            "y": 0.7568
          },
          {
            "x": 1,
            "y": 0.559
          }
        ],
        "breath": [
          {
            "x": 0,
            "y": 0.5
          },
          {
            "x": 1,
            "y": 0.5
          }
        ]
      }
    },
    {
      "start": 1.5,
      "end": 2.5,
      "pitch": 58,
      "vowel": "EE",
      "curves": {
        "pitch": [
          {
            "x": 0,
            "y": -17.5
          },
          {
            "x": 0.38,
            "y": 12.5
          },
          {
            "x": 1,
            "y": -7.5
          }
        ],
        "volume": [
          {
            "x": 0,
            "y": 0.559
          },
          {
            "x": 0.25,
            "y": 0.86
          },
          {
            "x": 0.8,
            "y": 0.7568
          },
          {
            "x": 1,
            "y": 0.559
          }
        ],
        "breath": [
          {
            "x": 0,
            "y": 0.5
          },
          {
            "x": 1,
            "y": 0.5
          }
        ]
      }
    },
    {
      "start": 2.5,
      "end": 3.25,
      "pitch": 57,
      "vowel": "EH",
      "curves": {
        "pitch": [
          {
            "x": 0,
            "y": -17.5
          },
          {
            "x": 0.38,
            "y": 12.5
          },
          {
            "x": 1,
            "y": -7.5
          }
        ],
        "volume": [
          {
            "x": 0,
            "y": 0.559
          },
          {
            "x": 0.25,
            "y": 0.86
          },
          {
            "x": 0.8,
            "y": 0.7568
          },
          {
            "x": 1,
            "y": 0.559
          }
        ],
        "breath": [
          {
            "x": 0,
            "y": 0.5
          },
          {
            "x": 1,
            "y": 0.5
          }
        ]
      }
    },
    {
      "start": 3.25,
      "end": 5.25,
      "pitch": 57,
      "vowel": "AH",
      "curves": {
        "pitch": [
          {
            "x": 0,
            "y": -17.5
          },
          {
            "x": 0.38,
            "y": 12.5
          },
          {
            "x": 1,
            "y": -7.5
          }
        ],
        "volume": [
          {
            "x": 0,
            "y": 0.559
          },
          {
            "x": 0.25,
            "y": 0.86
          },
          {
            "x": 0.8,
            "y": 0.7568
          },
          {
            "x": 1,
            "y": 0.559
          }
        ],
        "breath": [
          {
            "x": 0,
            "y": 0.5
          },
          {
            "x": 1,
            "y": 0.5
          }
        ]
      }
    }
  ],
  "lyrics": [
    {
      "word": "Can",
      "start": 0,
      "end": 0.75,
      "vowel": "AH",
      "timingMode": "natural"
    },
    {
      "word": "you",
      "start": 0.75,
      "end": 1.5,
      "vowel": "OO",
      "timingMode": "natural"
    },
    {
      "word": "hear",
      "start": 1.5,
      "end": 2.5,
      "vowel": "EE",
      "timingMode": "natural"
    },
    {
      "word": "me",
      "start": 2.5,
      "end": 3.25,
      "vowel": "EH",
      "timingMode": "natural"
    },
    {
      "word": "calling?",
      "start": 3.25,
      "end": 5.25,
      "vowel": "AH",
      "timingMode": "natural"
    }
  ],
  "voice": {
    "schema": "organism.voice.v1",
    "name": "Prosody study",
    "engine": "physical",
    "body": "male",
    "params": [
      0.58,
      0.36,
      0.45,
      0.16,
      0.14,
      0.58,
      0.25
    ],
    "formantShift": 0,
    "vowel": "AH"
  }
};
export function makeScore(speed=1,ending=0,engine='physical'){
  if(!Number.isFinite(speed)||speed<.6||speed>1.4||!Number.isFinite(ending)||ending< -2||ending>2||!['physical','reference'].includes(engine))throw Error('Invalid study controls');
  const score=structuredClone(baseline);
  score.name='Calling — '+Math.round(speed*100)+'% / '+ending+' st';
  score.voice.engine=engine;
  const word=score.lyrics.at(-1), note=score.notes.at(-1);
  word.end=word.start+(word.end-word.start)/speed;
  note.end=word.end;
  // The last note has a level reference contour; glide over its final 30%.
  note.curves.pitch=[{x:0,y:0},{x:.7,y:0},{x:1,y:ending*100}];
  return score;
}
