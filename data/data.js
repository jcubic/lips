window.BENCHMARK_DATA = {
  "lastUpdate": 1796548606099,
  "repoUrl": "https://github.com/jcubic/lips",
  "entries": {
    "LIPS interpreter benchmark": [
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "340b021e5edb82c1667437d8b50436a71eb5b6be",
          "message": "update GitHub benchmark workflow",
          "timestamp": "2026-08-14T17:22:29+02:00",
          "tree_id": "3a50c80122f7c08641b74925b7c120d9621115cc",
          "url": "https://github.com/jcubic/lips/commit/340b021e5edb82c1667437d8b50436a71eb5b6be"
        },
        "date": 1786721017966,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 1339,
            "range": "±1.85%",
            "unit": "ops/sec",
            "extra": "86 samples"
          },
          {
            "name": "array-map: mix",
            "value": 1195,
            "range": "±0.88%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "array-map: string",
            "value": 582,
            "range": "±0.74%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 2.9,
            "range": "±0.99%",
            "unit": "ops/sec",
            "extra": "12 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 1487,
            "range": "±1.00%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub T. Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b6d1146b7f3e9007d16701ff706466b0665a7c9a",
          "message": "Merge pull request #541 from jcubic/continuations-2\n\nContinuations and TCO",
          "timestamp": "2026-08-14T21:48:43+02:00",
          "tree_id": "f03520b73b5a2e480a39349a3d2e9ef89178d00d",
          "url": "https://github.com/jcubic/lips/commit/b6d1146b7f3e9007d16701ff706466b0665a7c9a"
        },
        "date": 1786736998931,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 578,
            "range": "±1.73%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 554,
            "range": "±0.35%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "array-map: string",
            "value": 247,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.27,
            "range": "±1.00%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 623,
            "range": "±0.60%",
            "unit": "ops/sec",
            "extra": "96 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "b10dd9168c913602cb408617308459ef69df702c",
          "message": "chore: update deps",
          "timestamp": "2026-08-15T00:17:16+02:00",
          "tree_id": "e749e1eb42dfe62d8971011f538abf2ffff2e0e7",
          "url": "https://github.com/jcubic/lips/commit/b10dd9168c913602cb408617308459ef69df702c"
        },
        "date": 1786745912219,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 641,
            "range": "±1.22%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 587,
            "range": "±0.78%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: string",
            "value": 259,
            "range": "±0.75%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 13.43,
            "range": "±1.45%",
            "unit": "ops/sec",
            "extra": "38 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 633,
            "range": "±0.79%",
            "unit": "ops/sec",
            "extra": "89 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "18b860aa26076492b3abc56e9347dddb9e827c4b",
          "message": "fix truncate function on rationals",
          "timestamp": "2026-08-15T13:05:50+02:00",
          "tree_id": "4a65650be13262acd5560b6c8bde6d7052279eb0",
          "url": "https://github.com/jcubic/lips/commit/18b860aa26076492b3abc56e9347dddb9e827c4b"
        },
        "date": 1786792042978,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 514,
            "range": "±1.63%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "array-map: mix",
            "value": 494,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: string",
            "value": 224,
            "range": "±0.86%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.32,
            "range": "±1.27%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 550,
            "range": "±1.34%",
            "unit": "ops/sec",
            "extra": "89 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub T. Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "7233c31ae67ca4edfe3f99c9bccd97b0d660af53",
          "message": "Merge branch 'master' into devel",
          "timestamp": "2026-08-15T19:08:34+02:00",
          "tree_id": "1a1a79ffb39e86b0fbfce42ebbb8956636a4fb77",
          "url": "https://github.com/jcubic/lips/commit/7233c31ae67ca4edfe3f99c9bccd97b0d660af53"
        },
        "date": 1786813788791,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 539,
            "range": "±1.62%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 525,
            "range": "±0.25%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: string",
            "value": 235,
            "range": "±0.75%",
            "unit": "ops/sec",
            "extra": "85 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.6,
            "range": "±1.02%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 585,
            "range": "±0.74%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "00123f1d5f23286125dd66c2c3ff5155fc8eb5b7",
          "message": "update browsrlist",
          "timestamp": "2026-08-15T20:38:35+02:00",
          "tree_id": "8a7083882013b0ed95abb007e500a59c7040ef79",
          "url": "https://github.com/jcubic/lips/commit/00123f1d5f23286125dd66c2c3ff5155fc8eb5b7"
        },
        "date": 1786819199905,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 523,
            "range": "±2.02%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "array-map: mix",
            "value": 508,
            "range": "±0.38%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "array-map: string",
            "value": 228,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.32,
            "range": "±0.93%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 568,
            "range": "±0.75%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "4a52d2638b4022c90f60cdc8cfe03b559fe37b17",
          "message": "fix `vector-fill!` off-by-one error",
          "timestamp": "2026-08-15T20:49:04+02:00",
          "tree_id": "0f3550111965118e2c7ea87cf191faabe0d7049d",
          "url": "https://github.com/jcubic/lips/commit/4a52d2638b4022c90f60cdc8cfe03b559fe37b17"
        },
        "date": 1786819818961,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 570,
            "range": "±1.73%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "array-map: mix",
            "value": 542,
            "range": "±0.92%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "array-map: string",
            "value": 243,
            "range": "±0.73%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.68,
            "range": "±1.45%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 610,
            "range": "±0.94%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "06d10b4a929ab3b1d69e4f32d85c55e70a1614c1",
          "message": "parallelize unit tests",
          "timestamp": "2026-08-15T22:31:58+02:00",
          "tree_id": "f52a6d5ab86b025cc4cf093ad20cb489f2f9f4f6",
          "url": "https://github.com/jcubic/lips/commit/06d10b4a929ab3b1d69e4f32d85c55e70a1614c1"
        },
        "date": 1786826002160,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 537,
            "range": "±1.60%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 514,
            "range": "±0.53%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: string",
            "value": 231,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.54,
            "range": "±1.61%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 572,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "5411151a7f4d7b8b9b440fc6cdbc02bbfeb388ce",
          "message": "add build artifacts",
          "timestamp": "2026-08-15T22:41:22+02:00",
          "tree_id": "3add64bffc5eccdd8e1eae0d92371c242eff77f5",
          "url": "https://github.com/jcubic/lips/commit/5411151a7f4d7b8b9b440fc6cdbc02bbfeb388ce"
        },
        "date": 1786826556925,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 564,
            "range": "±1.80%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 543,
            "range": "±0.33%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "array-map: string",
            "value": 241,
            "range": "±0.97%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.64,
            "range": "±0.88%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 608,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "f5efe3ab739a8b1a58864614c823646c7f651f08",
          "message": "refactor tests",
          "timestamp": "2026-08-15T23:19:34+02:00",
          "tree_id": "c1218776f4862c78a3ac537a94c9255707750498",
          "url": "https://github.com/jcubic/lips/commit/f5efe3ab739a8b1a58864614c823646c7f651f08"
        },
        "date": 1786829193952,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 561,
            "range": "±2.29%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 548,
            "range": "±0.36%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "array-map: string",
            "value": 248,
            "range": "±0.52%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 12.04,
            "range": "±0.77%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 623,
            "range": "±0.73%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "8a7261539fd7e40e8dfe469f53751af622f2ca14",
          "message": "chrore: fix workflow",
          "timestamp": "2026-08-15T23:41:45+02:00",
          "tree_id": "8eb34e258bfcdb70ac990f397c55ba698db89e19",
          "url": "https://github.com/jcubic/lips/commit/8a7261539fd7e40e8dfe469f53751af622f2ca14"
        },
        "date": 1786830185968,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 539,
            "range": "±1.69%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 522,
            "range": "±0.34%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "array-map: string",
            "value": 235,
            "range": "±0.29%",
            "unit": "ops/sec",
            "extra": "86 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.59,
            "range": "±1.93%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 583,
            "range": "±0.81%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "58dc10bd4a4f4a2547c1fd73c033d22e0687e23b",
          "message": "update workflows",
          "timestamp": "2026-08-16T00:02:27+02:00",
          "tree_id": "0546c37289ced232c65f7499b49d28d08f5623ff",
          "url": "https://github.com/jcubic/lips/commit/58dc10bd4a4f4a2547c1fd73c033d22e0687e23b"
        },
        "date": 1786831426344,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 534,
            "range": "±1.78%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 519,
            "range": "±0.40%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "array-map: string",
            "value": 233,
            "range": "±0.70%",
            "unit": "ops/sec",
            "extra": "85 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.44,
            "range": "±1.31%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 582,
            "range": "±0.80%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "6edfe27e751417ecea914e68ff3bace6fe20d271",
          "message": "fix flaky tests",
          "timestamp": "2026-08-16T00:52:15+02:00",
          "tree_id": "c82ba26efc3bc55541ec018a8a9f2a00c567f014",
          "url": "https://github.com/jcubic/lips/commit/6edfe27e751417ecea914e68ff3bace6fe20d271"
        },
        "date": 1786834420468,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 501,
            "range": "±2.00%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "array-map: mix",
            "value": 489,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: string",
            "value": 219,
            "range": "±0.87%",
            "unit": "ops/sec",
            "extra": "85 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.46,
            "range": "±0.85%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 550,
            "range": "±0.60%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "02e7e3b81ad07ec7673c674f9d7e347c93bcaf4f",
          "message": "add `#!cycle`/`#!no-cycle` and `#!promise`/`#!no-promise` optimization directives",
          "timestamp": "2026-08-16T11:59:18+02:00",
          "tree_id": "15488f050676c1f69f4be17e180ff909f0837004",
          "url": "https://github.com/jcubic/lips/commit/02e7e3b81ad07ec7673c674f9d7e347c93bcaf4f"
        },
        "date": 1786874440894,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 679,
            "range": "±1.54%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 680,
            "range": "±1.03%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: string",
            "value": 295,
            "range": "±0.80%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.4,
            "range": "±1.38%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 708,
            "range": "±0.74%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "c917268dabc8de766bfebb3a5d9f1e1a5887ea41",
          "message": "improve error handling + fix not function",
          "timestamp": "2026-08-16T14:37:10+02:00",
          "tree_id": "330cd33b87e85c0e4f56c3ec5f37afc02236018d",
          "url": "https://github.com/jcubic/lips/commit/c917268dabc8de766bfebb3a5d9f1e1a5887ea41"
        },
        "date": 1786884260394,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 697,
            "range": "±1.60%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 704,
            "range": "±0.57%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "array-map: string",
            "value": 303,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.68,
            "range": "±0.94%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 732,
            "range": "±0.72%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "6a79013ab1c3e83a17381e41e16237fae64cc20a",
          "message": "make directives return void",
          "timestamp": "2026-08-16T15:07:11+02:00",
          "tree_id": "e4efc743dd48ac773b5df6b5c266ea98f3e97ac0",
          "url": "https://github.com/jcubic/lips/commit/6a79013ab1c3e83a17381e41e16237fae64cc20a"
        },
        "date": 1786885709306,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 697,
            "range": "±1.52%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 704,
            "range": "±0.85%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: string",
            "value": 303,
            "range": "±0.74%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.91,
            "range": "±0.80%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 727,
            "range": "±1.10%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "74e2beae40b466d7b46e7efd8eb50045a042d5a8",
          "message": "fix LIPS in browser + add browser smoke test",
          "timestamp": "2026-08-16T16:34:10+02:00",
          "tree_id": "2052e0efbfcd0d8f73cedb786942c1518d2fb6be",
          "url": "https://github.com/jcubic/lips/commit/74e2beae40b466d7b46e7efd8eb50045a042d5a8"
        },
        "date": 1786890935426,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 668,
            "range": "±1.58%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 683,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: string",
            "value": 295,
            "range": "±0.68%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.47,
            "range": "±0.99%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 713,
            "range": "±0.35%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "12a129ec0b2d26ce202253d1376f9c9c403dfd76",
          "message": "make generator function sync",
          "timestamp": "2026-08-16T20:01:29+02:00",
          "tree_id": "3452ef9637303df20f747add57d990ac72ba6969",
          "url": "https://github.com/jcubic/lips/commit/12a129ec0b2d26ce202253d1376f9c9c403dfd76"
        },
        "date": 1786903384436,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 902,
            "range": "±1.33%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 883,
            "range": "±0.64%",
            "unit": "ops/sec",
            "extra": "96 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 1.12,
            "range": "±1.58%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 377,
            "range": "±1.16%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 15.31,
            "range": "±0.25%",
            "unit": "ops/sec",
            "extra": "42 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 892,
            "range": "±0.61%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "698ab0bfd447db90ea59e9de9b04e23d1452a654",
          "message": "enable metadata when using calling (trace)",
          "timestamp": "2026-08-16T20:45:06+02:00",
          "tree_id": "c38c2fa04cba60ea00a29ef4d90ef50b1ad5fd0c",
          "url": "https://github.com/jcubic/lips/commit/698ab0bfd447db90ea59e9de9b04e23d1452a654"
        },
        "date": 1786905999882,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 738,
            "range": "±1.73%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 740,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.88,
            "range": "±0.31%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 319,
            "range": "±0.48%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.79,
            "range": "±0.34%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 738,
            "range": "±3.64%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "eb184013db92a15d52bf16f53de865a738bdd424",
          "message": "fix and improve error handling",
          "timestamp": "2026-08-16T23:58:41+02:00",
          "tree_id": "4986a5e431e7fed6ffcf89e6bceb0d5f2ad21023",
          "url": "https://github.com/jcubic/lips/commit/eb184013db92a15d52bf16f53de865a738bdd424"
        },
        "date": 1786917619581,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 673,
            "range": "±1.64%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 678,
            "range": "±0.68%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.76,
            "range": "±1.10%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 289,
            "range": "±0.42%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.44,
            "range": "±0.29%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 702,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "b6d7a818541c5031d477f9b86c67217ffc040d6c",
          "message": "fix promise quotation",
          "timestamp": "2026-08-17T01:01:46+02:00",
          "tree_id": "b6af3d3c09f17fa01b723c6774446452679ef259",
          "url": "https://github.com/jcubic/lips/commit/b6d7a818541c5031d477f9b86c67217ffc040d6c"
        },
        "date": 1786921411696,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 677,
            "range": "±1.50%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 687,
            "range": "±0.59%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.78,
            "range": "±1.05%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 292,
            "range": "±0.62%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.62,
            "range": "±0.17%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 712,
            "range": "±0.77%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "1cd6bf07d44738c9820d696047d8d275ab25fba9",
          "message": "add `async-generator` function",
          "timestamp": "2026-08-17T01:43:23+02:00",
          "tree_id": "bd7f276c24a3ab5c0c75c7f18a463a41ecf6053c",
          "url": "https://github.com/jcubic/lips/commit/1cd6bf07d44738c9820d696047d8d275ab25fba9"
        },
        "date": 1786923897948,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 679,
            "range": "±1.74%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 688,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.79,
            "range": "±0.30%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 293,
            "range": "±0.70%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.66,
            "range": "±0.79%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 713,
            "range": "±0.52%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "91a4462e05fce73f15ad2380261cc690da8b42c3",
          "message": "remove trace from -m/--meta CLI flags",
          "timestamp": "2026-08-17T01:49:32+02:00",
          "tree_id": "703a16c5f6d46407370c22b47462ddd1f9119c84",
          "url": "https://github.com/jcubic/lips/commit/91a4462e05fce73f15ad2380261cc690da8b42c3"
        },
        "date": 1786924267888,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 717,
            "range": "±2.68%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 734,
            "range": "±0.64%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.88,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 312,
            "range": "±1.04%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.71,
            "range": "±0.29%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 757,
            "range": "±1.09%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "cb189c6836fc03f6cc4b95cc2dffecd53b1c5e3a",
          "message": "fix repr and type of iterators",
          "timestamp": "2026-08-17T12:11:44+02:00",
          "tree_id": "c8e2900bf3b49daecfc52d046cb89e97fef276a7",
          "url": "https://github.com/jcubic/lips/commit/cb189c6836fc03f6cc4b95cc2dffecd53b1c5e3a"
        },
        "date": 1786961610163,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 672,
            "range": "±1.38%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 675,
            "range": "±0.67%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.77,
            "range": "±0.99%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 289,
            "range": "±0.69%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.41,
            "range": "±0.40%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 706,
            "range": "±0.59%",
            "unit": "ops/sec",
            "extra": "90 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "fb31f1f3829d94a88621c96ea697dacb2db13bc7",
          "message": "chore: update deps",
          "timestamp": "2026-08-17T12:15:47+02:00",
          "tree_id": "5d0e973fbded81f0456528ad1fe2040a60d9265c",
          "url": "https://github.com/jcubic/lips/commit/fb31f1f3829d94a88621c96ea697dacb2db13bc7"
        },
        "date": 1786961845984,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 658,
            "range": "±1.62%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 666,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.76,
            "range": "±1.21%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 285,
            "range": "±0.82%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.42,
            "range": "±0.87%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 698,
            "range": "±0.61%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub T. Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "2a490af855d334b2442e2f24dc071502402b3dad",
          "message": "Merge pull request #542 from jcubic/devel\n\nVersion 1.0.0-beta.22",
          "timestamp": "2026-08-17T12:28:58+02:00",
          "tree_id": "59a7057f43cb13680071e6ede71f44b19cebdf14",
          "url": "https://github.com/jcubic/lips/commit/2a490af855d334b2442e2f24dc071502402b3dad"
        },
        "date": 1786962623414,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 1094,
            "range": "±1.58%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 1062,
            "range": "±0.80%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 1.34,
            "range": "±3.70%",
            "unit": "ops/sec",
            "extra": "8 samples"
          },
          {
            "name": "array-map: string",
            "value": 484,
            "range": "±0.84%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 19.49,
            "range": "±1.43%",
            "unit": "ops/sec",
            "extra": "37 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 1093,
            "range": "±1.59%",
            "unit": "ops/sec",
            "extra": "88 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "9302bb28331b35aa5c0b10a5179d7b898f865d47",
          "message": "chore: accept npm script",
          "timestamp": "2026-08-17T12:40:45+02:00",
          "tree_id": "9fab3b7e0b14dab535efd47243d9823b742dc61d",
          "url": "https://github.com/jcubic/lips/commit/9302bb28331b35aa5c0b10a5179d7b898f865d47"
        },
        "date": 1786963341597,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 718,
            "range": "±1.58%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 721,
            "range": "±0.64%",
            "unit": "ops/sec",
            "extra": "96 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.86,
            "range": "±0.57%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 307,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.47,
            "range": "±0.21%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 744,
            "range": "±0.57%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "43996d5c3021c8ca47f82df53e9807b3f255024b",
          "message": "version 1.0.0-beta.22.1",
          "timestamp": "2026-08-17T13:01:43+02:00",
          "tree_id": "ba4e3e0fcc9dd80c182fbb4c871e6cebe91524da",
          "url": "https://github.com/jcubic/lips/commit/43996d5c3021c8ca47f82df53e9807b3f255024b"
        },
        "date": 1786964616368,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 677,
            "range": "±1.62%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 685,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.78,
            "range": "±0.81%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 293,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.57,
            "range": "±0.22%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 702,
            "range": "±0.73%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": false,
          "id": "3607d6dc06645bd83e350219fd7dad1d21e85ece",
          "message": "add deep wiki badge",
          "timestamp": "2026-08-17T14:25:48+02:00",
          "tree_id": "08349ac5e80ea1a871c099650cefd15bdda7bde5",
          "url": "https://github.com/jcubic/lips/commit/3607d6dc06645bd83e350219fd7dad1d21e85ece"
        },
        "date": 1786969988696,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 681,
            "range": "±1.38%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 684,
            "range": "±1.02%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.79,
            "range": "±0.57%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 295,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.66,
            "range": "±0.25%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 716,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "2a3bea4b58505272d4aeb50fb4a973ef5b1ece26",
          "message": "fix output list from syntax-rules #546",
          "timestamp": "2026-08-19T00:27:09+02:00",
          "tree_id": "daa7596c3787674025a836aa7e2bd5a0373757de",
          "url": "https://github.com/jcubic/lips/commit/2a3bea4b58505272d4aeb50fb4a973ef5b1ece26"
        },
        "date": 1787092147545,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 700,
            "range": "±3.23%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "array-map: mix",
            "value": 722,
            "range": "±0.62%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.86,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 310,
            "range": "±0.54%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.7,
            "range": "±0.87%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 758,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "96 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "6607ddb54a64d0da2b157def8eeaec2fb0ef7195",
          "message": "fix nested ellipsis with empty identifier",
          "timestamp": "2026-08-19T01:37:27+02:00",
          "tree_id": "0013fe18f08b61d55dbd5c2d4f5bdeb36e07c446",
          "url": "https://github.com/jcubic/lips/commit/6607ddb54a64d0da2b157def8eeaec2fb0ef7195"
        },
        "date": 1787096333985,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 1068,
            "range": "±1.50%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 1082,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 1.35,
            "range": "±2.28%",
            "unit": "ops/sec",
            "extra": "8 samples"
          },
          {
            "name": "array-map: string",
            "value": 450,
            "range": "±1.13%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 19.28,
            "range": "±1.21%",
            "unit": "ops/sec",
            "extra": "47 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 1075,
            "range": "±0.99%",
            "unit": "ops/sec",
            "extra": "90 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "81a100a5d775d3d981086e0af6c0f41e232b7f98",
          "message": "fix define inside syntax-rules #170",
          "timestamp": "2026-08-19T10:24:29+02:00",
          "tree_id": "0705729b04de73278292d836288206c9e9137062",
          "url": "https://github.com/jcubic/lips/commit/81a100a5d775d3d981086e0af6c0f41e232b7f98"
        },
        "date": 1787127970955,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 667,
            "range": "±2.09%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "array-map: mix",
            "value": 680,
            "range": "±1.23%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.78,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 290,
            "range": "±0.50%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.66,
            "range": "±0.18%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 700,
            "range": "±0.81%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "6ddd209166b7011ef7031d96b190d398bfd45a9e",
          "message": "add free-identifier=? function #296",
          "timestamp": "2026-08-19T11:37:27+02:00",
          "tree_id": "4db92e30297a07f6f8b123ea7e1ffe5d4feff796",
          "url": "https://github.com/jcubic/lips/commit/6ddd209166b7011ef7031d96b190d398bfd45a9e"
        },
        "date": 1787132354731,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 883,
            "range": "±1.60%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 867,
            "range": "±0.87%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 1.14,
            "range": "±1.06%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 383,
            "range": "±0.73%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 15.52,
            "range": "±0.47%",
            "unit": "ops/sec",
            "extra": "43 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 945,
            "range": "±0.90%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "fc62ff9c99c601ec37823a1dfe554c46919d096c",
          "message": "add failing test for #291",
          "timestamp": "2026-08-19T14:15:16+02:00",
          "tree_id": "29f17a1171445aafc95cc295b8f258bf184ffc04",
          "url": "https://github.com/jcubic/lips/commit/fc62ff9c99c601ec37823a1dfe554c46919d096c"
        },
        "date": 1787141800724,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 1011,
            "range": "±1.68%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "array-map: mix",
            "value": 1007,
            "range": "±0.68%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 1.23,
            "range": "±0.45%",
            "unit": "ops/sec",
            "extra": "8 samples"
          },
          {
            "name": "array-map: string",
            "value": 432,
            "range": "±0.34%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 17.11,
            "range": "±0.25%",
            "unit": "ops/sec",
            "extra": "47 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 1050,
            "range": "±0.64%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "f700749328b3405a8d140c9b293041042ab0435b",
          "message": "fix invalid test #291",
          "timestamp": "2026-08-19T16:04:03+02:00",
          "tree_id": "f35e2aa29242d742038fbcf9699a3ffdbb7bd16c",
          "url": "https://github.com/jcubic/lips/commit/f700749328b3405a8d140c9b293041042ab0435b"
        },
        "date": 1787148333706,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 1069,
            "range": "±0.89%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 1040,
            "range": "±0.70%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 1.35,
            "range": "±0.40%",
            "unit": "ops/sec",
            "extra": "8 samples"
          },
          {
            "name": "array-map: string",
            "value": 452,
            "range": "±0.61%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 19.56,
            "range": "±0.27%",
            "unit": "ops/sec",
            "extra": "53 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 1090,
            "range": "±0.77%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "ea14c78df653a3a754d673c216b2930d50fcd07d",
          "message": "fix syntax-rules and add SRFI-197 #43 #357",
          "timestamp": "2026-08-19T22:33:47+02:00",
          "tree_id": "6106e1456f1773f29a5bf6f2a6268ee7f13b6712",
          "url": "https://github.com/jcubic/lips/commit/ea14c78df653a3a754d673c216b2930d50fcd07d"
        },
        "date": 1787171735625,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 715,
            "range": "±1.85%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 720,
            "range": "±0.52%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.87,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 299,
            "range": "±2.68%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.68,
            "range": "±0.44%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 761,
            "range": "±0.45%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "c8cba324df1eab00115dad435a9613bbd8c5435b",
          "message": "update README",
          "timestamp": "2026-08-19T23:59:55+02:00",
          "tree_id": "f2159a2cb86a160bf9729282b33cadb59f4591e8",
          "url": "https://github.com/jcubic/lips/commit/c8cba324df1eab00115dad435a9613bbd8c5435b"
        },
        "date": 1787176896785,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 670,
            "range": "±1.68%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 674,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.78,
            "range": "±0.51%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 290,
            "range": "±0.47%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.37,
            "range": "±0.60%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 707,
            "range": "±0.54%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "2cae777f7a5f4d5da1f771757976063b4784868c",
          "message": "update copyright note",
          "timestamp": "2026-08-20T00:05:08+02:00",
          "tree_id": "29429139489b527808977baba19b07bb916ac8f3",
          "url": "https://github.com/jcubic/lips/commit/2cae777f7a5f4d5da1f771757976063b4784868c"
        },
        "date": 1787177212336,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 672,
            "range": "±1.37%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 673,
            "range": "±0.93%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.78,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 291,
            "range": "±0.31%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.48,
            "range": "±0.41%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 705,
            "range": "±0.75%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "ba4171ce212e53a745eead40c42501be60ed7869",
          "message": "update list of SRFI in --version option",
          "timestamp": "2026-08-20T11:15:47+02:00",
          "tree_id": "77409fbe21ccd809a63b0b1afafb9d5da01943fc",
          "url": "https://github.com/jcubic/lips/commit/ba4171ce212e53a745eead40c42501be60ed7869"
        },
        "date": 1787217445710,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 663,
            "range": "±1.57%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 669,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.76,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 285,
            "range": "±0.47%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.27,
            "range": "±0.34%",
            "unit": "ops/sec",
            "extra": "32 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 691,
            "range": "±0.65%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "96c9d44c1df542401ee2eb9e581a25d7a848627f",
          "message": "update CHANGELOG",
          "timestamp": "2026-08-20T11:53:55+02:00",
          "tree_id": "7d0c6b24913d61767c2364ac034a4479dbd503e5",
          "url": "https://github.com/jcubic/lips/commit/96c9d44c1df542401ee2eb9e581a25d7a848627f"
        },
        "date": 1787219732113,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 665,
            "range": "±1.78%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 668,
            "range": "±0.76%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.78,
            "range": "±0.61%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 287,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.48,
            "range": "±0.56%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 689,
            "range": "±0.87%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "bcab6a9f5a919f03185b2364c7e1705f524b2800",
          "message": "update CHANGELOG",
          "timestamp": "2026-08-20T12:38:07+02:00",
          "tree_id": "a8c940970e1bee10d0083a1cd9d0d42d5dc0cd27",
          "url": "https://github.com/jcubic/lips/commit/bcab6a9f5a919f03185b2364c7e1705f524b2800"
        },
        "date": 1787222384615,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 650,
            "range": "±1.69%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 663,
            "range": "±0.89%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.74,
            "range": "±1.07%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 281,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.09,
            "range": "±0.70%",
            "unit": "ops/sec",
            "extra": "32 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 679,
            "range": "±0.69%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "401d93cc703dd03c08709b5172c13a7cbe79c269",
          "message": "update CHANGELOG",
          "timestamp": "2026-08-20T16:37:27+02:00",
          "tree_id": "21e1ce355f5a86b366ff43b54b2a7e332acd2656",
          "url": "https://github.com/jcubic/lips/commit/401d93cc703dd03c08709b5172c13a7cbe79c269"
        },
        "date": 1787236750306,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 661,
            "range": "±1.80%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 671,
            "range": "±0.36%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.77,
            "range": "±0.68%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 284,
            "range": "±0.88%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.36,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 684,
            "range": "±1.47%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "80c4fb67c2e2ab6bb7b494d1bfaaa5155a6a1793",
          "message": "add (environment) compatibility function",
          "timestamp": "2026-08-20T17:22:44+02:00",
          "tree_id": "f2100a5e34b96faef7e71f1c6307fdc263d1fed5",
          "url": "https://github.com/jcubic/lips/commit/80c4fb67c2e2ab6bb7b494d1bfaaa5155a6a1793"
        },
        "date": 1787239449939,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 901,
            "range": "±2.11%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "array-map: mix",
            "value": 898,
            "range": "±2.26%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 1.09,
            "range": "±0.40%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 391,
            "range": "±0.51%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 14.84,
            "range": "±0.20%",
            "unit": "ops/sec",
            "extra": "41 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 950,
            "range": "±0.61%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "d04ecd4babf231cffe5dfdb11c6ba29be89be098",
          "message": "add (environment) compatibility function",
          "timestamp": "2026-08-20T17:24:30+02:00",
          "tree_id": "6421003aa336e4a0b0267710b4b51dea7cc8dac2",
          "url": "https://github.com/jcubic/lips/commit/d04ecd4babf231cffe5dfdb11c6ba29be89be098"
        },
        "date": 1787239574598,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 655,
            "range": "±1.54%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 664,
            "range": "±0.78%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.76,
            "range": "±0.49%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 284,
            "range": "±0.62%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.23,
            "range": "±0.29%",
            "unit": "ops/sec",
            "extra": "32 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 686,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "90 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "754158cfe4d44877e05ebd67c89cc1870881a611",
          "message": "build",
          "timestamp": "2026-08-20T18:07:03+02:00",
          "tree_id": "e6385eff2d3fa408097302c361ed6cc3aba8e079",
          "url": "https://github.com/jcubic/lips/commit/754158cfe4d44877e05ebd67c89cc1870881a611"
        },
        "date": 1787242119205,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 726,
            "range": "±1.85%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 731,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.87,
            "range": "±0.52%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 311,
            "range": "±0.51%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.53,
            "range": "±0.65%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 753,
            "range": "±0.52%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "5122ed55cefc38aed9b2c1118330f273d45b9b27",
          "message": "fix utf8->string",
          "timestamp": "2026-08-20T18:18:59+02:00",
          "tree_id": "46d23a8d0ff39a973834b9e29fde0644f9b9a7c1",
          "url": "https://github.com/jcubic/lips/commit/5122ed55cefc38aed9b2c1118330f273d45b9b27"
        },
        "date": 1787242836625,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 662,
            "range": "±1.56%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 669,
            "range": "±0.38%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.76,
            "range": "±1.25%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 287,
            "range": "±0.57%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.29,
            "range": "±1.30%",
            "unit": "ops/sec",
            "extra": "32 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 695,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "883d4a8b8c0d6ccd262d7842d4f70c91cba76c7f",
          "message": "update docs",
          "timestamp": "2026-08-20T20:41:45+02:00",
          "tree_id": "cada075aa3750ff161fd9b9d58206ca10a811189",
          "url": "https://github.com/jcubic/lips/commit/883d4a8b8c0d6ccd262d7842d4f70c91cba76c7f"
        },
        "date": 1787251399787,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 908,
            "range": "±1.83%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 919,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "96 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 1.08,
            "range": "±0.76%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 389,
            "range": "±0.40%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 14.68,
            "range": "±0.22%",
            "unit": "ops/sec",
            "extra": "41 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 947,
            "range": "±0.70%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "b5db5014f6e40568e997484661d93d12737741e3",
          "message": "fix `lcm` and `gcd`",
          "timestamp": "2026-08-21T01:21:48+02:00",
          "tree_id": "dd394058b906aff461f5b9b9bb57915328935458",
          "url": "https://github.com/jcubic/lips/commit/b5db5014f6e40568e997484661d93d12737741e3"
        },
        "date": 1787268206271,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 665,
            "range": "±1.71%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 673,
            "range": "±0.93%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.78,
            "range": "±0.84%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 288,
            "range": "±0.80%",
            "unit": "ops/sec",
            "extra": "86 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.52,
            "range": "±0.19%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 701,
            "range": "±0.59%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "6b36abe3452bbccb89311d0079a0be4ed983f9bd",
          "message": "make `make-promise` R7RS compatible",
          "timestamp": "2026-08-21T23:11:57+02:00",
          "tree_id": "f80d68a44272914d74bf9b893d49b5114d2677dd",
          "url": "https://github.com/jcubic/lips/commit/6b36abe3452bbccb89311d0079a0be4ed983f9bd"
        },
        "date": 1787346818511,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 693,
            "range": "±1.07%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 682,
            "range": "±0.67%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.86,
            "range": "±0.69%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 293,
            "range": "±0.50%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 12.07,
            "range": "±0.25%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 718,
            "range": "±0.67%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "2602582c754afa76216eb4fc93f7b66df5493591",
          "message": "add make install #547",
          "timestamp": "2026-08-22T19:23:16+02:00",
          "tree_id": "74a76c5b2cfecf0e4fbaaac0eee7b3b7d3dd4a48",
          "url": "https://github.com/jcubic/lips/commit/2602582c754afa76216eb4fc93f7b66df5493591"
        },
        "date": 1787419496348,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 720,
            "range": "±1.51%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "array-map: mix",
            "value": 722,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.87,
            "range": "±0.27%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 306,
            "range": "±1.55%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 12.01,
            "range": "±0.35%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 749,
            "range": "±0.47%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "db15ff8dce77b5eda2ea57a357dbb9c4b90d38f3",
          "message": "add R7RS Chibi test suite",
          "timestamp": "2026-08-22T23:07:44+02:00",
          "tree_id": "07ba77296897a00977285aba98ffc1a4b6423105",
          "url": "https://github.com/jcubic/lips/commit/db15ff8dce77b5eda2ea57a357dbb9c4b90d38f3"
        },
        "date": 1787432974995,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 670,
            "range": "±1.40%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 674,
            "range": "±0.59%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.78,
            "range": "±0.87%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 290,
            "range": "±0.52%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.57,
            "range": "±0.22%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 703,
            "range": "±0.64%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "6b5a9c397a5455e707c865cfe607be389af7acbb",
          "message": "fix typo + add comments",
          "timestamp": "2026-08-22T23:24:26+02:00",
          "tree_id": "de20aa07688f8f6efab59de01f79ff68380a7dda",
          "url": "https://github.com/jcubic/lips/commit/6b5a9c397a5455e707c865cfe607be389af7acbb"
        },
        "date": 1787433943779,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 1099,
            "range": "±1.50%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 1103,
            "range": "±1.05%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 1.43,
            "range": "±1.10%",
            "unit": "ops/sec",
            "extra": "8 samples"
          },
          {
            "name": "array-map: string",
            "value": 446,
            "range": "±1.14%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 19.54,
            "range": "±1.87%",
            "unit": "ops/sec",
            "extra": "37 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 1118,
            "range": "±0.99%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "0775b9d746c54f9e35d0bda36a85746077d67223",
          "message": "fix parsing #d10.+10.i",
          "timestamp": "2026-08-22T23:46:47+02:00",
          "tree_id": "6b5130930deb1b50125da4e71dbefc0a9dc0cf1b",
          "url": "https://github.com/jcubic/lips/commit/0775b9d746c54f9e35d0bda36a85746077d67223"
        },
        "date": 1787435303716,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 679,
            "range": "±1.54%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 677,
            "range": "±1.14%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.8,
            "range": "±0.65%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 295,
            "range": "±0.67%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.88,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 717,
            "range": "±0.37%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "2ff0c272189d8fdd63ecf3d9562f45cc21d6c4e3",
          "message": "improve scheme error functions",
          "timestamp": "2026-08-23T00:14:32+02:00",
          "tree_id": "fa62a97e84551d11dde22c997a2af24272124197",
          "url": "https://github.com/jcubic/lips/commit/2ff0c272189d8fdd63ecf3d9562f45cc21d6c4e3"
        },
        "date": 1787436979960,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 670,
            "range": "±1.56%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 672,
            "range": "±0.54%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.78,
            "range": "±1.04%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 287,
            "range": "±0.33%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.83,
            "range": "±0.17%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 701,
            "range": "±0.53%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "a5be20e00f35f8c9c09845b3aef856f5d5cad2f0",
          "message": "improve scheme error functions",
          "timestamp": "2026-08-23T00:24:34+02:00",
          "tree_id": "010b70a245a9690d1fd120cc8556683c1c81e601",
          "url": "https://github.com/jcubic/lips/commit/a5be20e00f35f8c9c09845b3aef856f5d5cad2f0"
        },
        "date": 1787437576437,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 663,
            "range": "±1.86%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "array-map: mix",
            "value": 674,
            "range": "±0.81%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.78,
            "range": "±0.95%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 286,
            "range": "±0.90%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.69,
            "range": "±0.30%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 702,
            "range": "±0.72%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "d2b25ce3a1cf7489f4079e1774ba9bacba06764b",
          "message": "breaking: remove automatic BigInt using scientific notation #550",
          "timestamp": "2026-08-23T12:09:00+02:00",
          "tree_id": "afc3fdd2607b00467f5c6b7efb10d7f94e577c6d",
          "url": "https://github.com/jcubic/lips/commit/d2b25ce3a1cf7489f4079e1774ba9bacba06764b"
        },
        "date": 1787479838974,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 672,
            "range": "±1.48%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 668,
            "range": "±0.69%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.79,
            "range": "±0.54%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 292,
            "range": "±0.69%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.69,
            "range": "±0.37%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 711,
            "range": "±0.64%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "fa6a32cf108e6520e14c832865a3292f17035fed",
          "message": "breaking: remove automatic BigInt using scientific notation #550",
          "timestamp": "2026-08-23T12:35:27+02:00",
          "tree_id": "f3a64ba6aad5fd599f6e1785606bde591197da2b",
          "url": "https://github.com/jcubic/lips/commit/fa6a32cf108e6520e14c832865a3292f17035fed"
        },
        "date": 1787481429321,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 728,
            "range": "±1.81%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 734,
            "range": "±0.70%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.88,
            "range": "±0.61%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 310,
            "range": "±0.60%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 12.05,
            "range": "±0.26%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 762,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "72fb4d25f12bb51296a033e1f23c6de3946ada64",
          "message": "fix parsing invalid cons",
          "timestamp": "2026-08-23T13:09:08+02:00",
          "tree_id": "4e6decdd6443dcc062821a1697132f1fdbc0ef2b",
          "url": "https://github.com/jcubic/lips/commit/72fb4d25f12bb51296a033e1f23c6de3946ada64"
        },
        "date": 1787483532392,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 737,
            "range": "±1.63%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 738,
            "range": "±0.76%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.91,
            "range": "±0.85%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 306,
            "range": "±0.34%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.67,
            "range": "±0.19%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 742,
            "range": "±0.56%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "5c0c7468d5815d291db38487e588ab6a9a2cf526",
          "message": "fix parsing inline comments inside cons cells",
          "timestamp": "2026-08-23T13:49:49+02:00",
          "tree_id": "f0269f71ea415aa4315c04dc8f279de15807fcd7",
          "url": "https://github.com/jcubic/lips/commit/5c0c7468d5815d291db38487e588ab6a9a2cf526"
        },
        "date": 1787485889534,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 670,
            "range": "±1.58%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 675,
            "range": "±0.60%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.78,
            "range": "±0.50%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 288,
            "range": "±0.59%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.73,
            "range": "±0.27%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 698,
            "range": "±0.61%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "ed77bea03c604e455e982c9d9598b8d55206631f",
          "message": "remove dead code",
          "timestamp": "2026-08-23T18:11:33+02:00",
          "tree_id": "f847b99c487dfd537670dbcb07e5567f1d4046e8",
          "url": "https://github.com/jcubic/lips/commit/ed77bea03c604e455e982c9d9598b8d55206631f"
        },
        "date": 1787501598637,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 639,
            "range": "±1.89%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 650,
            "range": "±0.54%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.75,
            "range": "±1.20%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 281,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.35,
            "range": "±0.38%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 682,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "325ea6e30cf66412a74d1e81ceac318af6b09458",
          "message": "add unit test for promise resolving from JS realm",
          "timestamp": "2026-08-23T18:48:31+02:00",
          "tree_id": "98bfdb6bcdbbc75da689ee3ab496a90ccd860c95",
          "url": "https://github.com/jcubic/lips/commit/325ea6e30cf66412a74d1e81ceac318af6b09458"
        },
        "date": 1787504052443,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 750,
            "range": "±1.92%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 759,
            "range": "±0.40%",
            "unit": "ops/sec",
            "extra": "96 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.91,
            "range": "±0.76%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 322,
            "range": "±0.30%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 12.5,
            "range": "±0.18%",
            "unit": "ops/sec",
            "extra": "35 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 780,
            "range": "±0.57%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "faf12fb93e16d266b3495bf030f2d37441bc88dd",
          "message": "fix repr of special symbols",
          "timestamp": "2026-08-23T19:07:48+02:00",
          "tree_id": "cb3355a448444840c1ebe4c42b0994910a7756ab",
          "url": "https://github.com/jcubic/lips/commit/faf12fb93e16d266b3495bf030f2d37441bc88dd"
        },
        "date": 1787505009894,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 743,
            "range": "±1.73%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 746,
            "range": "±0.62%",
            "unit": "ops/sec",
            "extra": "96 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.9,
            "range": "±0.65%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 319,
            "range": "±0.61%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 12.21,
            "range": "±0.20%",
            "unit": "ops/sec",
            "extra": "35 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 777,
            "range": "±0.81%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "d29ca599c9f1f1c57478d8689d6dbc11325dca2c",
          "message": "fix handling promises from call-with-values producer",
          "timestamp": "2026-08-23T21:04:13+02:00",
          "tree_id": "c6e90d931b787ea3f0ab2e171fb407b3926b5361",
          "url": "https://github.com/jcubic/lips/commit/d29ca599c9f1f1c57478d8689d6dbc11325dca2c"
        },
        "date": 1787512377786,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 700,
            "range": "±1.47%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 700,
            "range": "±0.49%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.8,
            "range": "±0.90%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 300,
            "range": "±0.53%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 12.06,
            "range": "±0.21%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 726,
            "range": "±0.52%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "006db23df61ab9eaaeda5fe4c4901f1fbe168460",
          "message": "chore: merge coverage from both tests",
          "timestamp": "2026-08-23T21:18:29+02:00",
          "tree_id": "434ca07e57a09891ad6f5dd3960db16c1a1e795c",
          "url": "https://github.com/jcubic/lips/commit/006db23df61ab9eaaeda5fe4c4901f1fbe168460"
        },
        "date": 1787512818888,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 742,
            "range": "±1.78%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 747,
            "range": "±0.51%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.9,
            "range": "±0.68%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 319,
            "range": "±1.40%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 12.33,
            "range": "±0.28%",
            "unit": "ops/sec",
            "extra": "35 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 782,
            "range": "±0.97%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "f9aded6a22ce67af4634ad2197dc4485285015ba",
          "message": "fix coverage ignore markers",
          "timestamp": "2026-08-23T22:12:24+02:00",
          "tree_id": "f172e1b405576b32af9e7f570ef853076f44c0bf",
          "url": "https://github.com/jcubic/lips/commit/f9aded6a22ce67af4634ad2197dc4485285015ba"
        },
        "date": 1787516047194,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 664,
            "range": "±1.73%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "array-map: mix",
            "value": 669,
            "range": "±0.64%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.78,
            "range": "±0.64%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 284,
            "range": "±0.72%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.78,
            "range": "±0.29%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 696,
            "range": "±0.54%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "7374395df6702c6ad216808b7ce966271c64a899",
          "message": "fix using LIPS in web workers #555",
          "timestamp": "2026-08-24T01:23:55+02:00",
          "tree_id": "2e8c77ee5851a37688b4b1a69b9ecb36636a64a7",
          "url": "https://github.com/jcubic/lips/commit/7374395df6702c6ad216808b7ce966271c64a899"
        },
        "date": 1787527539773,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 666,
            "range": "±1.84%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "array-map: mix",
            "value": 671,
            "range": "±1.16%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.78,
            "range": "±1.00%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 286,
            "range": "±0.76%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.92,
            "range": "±0.21%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 695,
            "range": "±0.87%",
            "unit": "ops/sec",
            "extra": "88 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "849978b550ee44b8ba8260ca31cf36846dbc0280",
          "message": "fix (load) from web worker #555",
          "timestamp": "2026-08-24T11:00:18+02:00",
          "tree_id": "b10bb9d54416f93367f435b4133ff85cfdb21fcd",
          "url": "https://github.com/jcubic/lips/commit/849978b550ee44b8ba8260ca31cf36846dbc0280"
        },
        "date": 1787562113109,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 750,
            "range": "±1.57%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 750,
            "range": "±0.60%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.91,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 319,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 12.18,
            "range": "±0.22%",
            "unit": "ops/sec",
            "extra": "35 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 786,
            "range": "±0.51%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "0e83b166c786dceec88e10fdf000e276fa6f4bab",
          "message": "fix (load) from web worker #555",
          "timestamp": "2026-08-24T11:01:15+02:00",
          "tree_id": "2de921e5d7dc60ae66dafe6074ed9af119d92a23",
          "url": "https://github.com/jcubic/lips/commit/0e83b166c786dceec88e10fdf000e276fa6f4bab"
        },
        "date": 1787562163851,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 919,
            "range": "±1.34%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "array-map: mix",
            "value": 903,
            "range": "±0.81%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 1.18,
            "range": "±2.52%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 395,
            "range": "±0.89%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 16.43,
            "range": "±0.78%",
            "unit": "ops/sec",
            "extra": "45 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 954,
            "range": "±0.74%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "9bfb34f5e11f6755ee8833727bef4170de4c186d",
          "message": "fix coverage ignore marker",
          "timestamp": "2026-08-24T11:05:27+02:00",
          "tree_id": "9941c9c59e2d528269d6da3a1587b8a68368ce58",
          "url": "https://github.com/jcubic/lips/commit/9bfb34f5e11f6755ee8833727bef4170de4c186d"
        },
        "date": 1787562426803,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 698,
            "range": "±1.41%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 697,
            "range": "±0.65%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 0.8,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 297,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 11.91,
            "range": "±0.24%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 718,
            "range": "±0.45%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "ae3e593cdc26d9cf3c042efe0b90a43a55e84c0f",
          "message": "improve benchamrk testing",
          "timestamp": "2026-08-24T11:29:36+02:00",
          "tree_id": "9f432b6e1f584bb8f5f14014bdc66fb8c0e30a1a",
          "url": "https://github.com/jcubic/lips/commit/ae3e593cdc26d9cf3c042efe0b90a43a55e84c0f"
        },
        "date": 1787563882365,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 87148.39,
            "range": "±1.55%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "array-map: mix",
            "value": 88425.84,
            "range": "±0.79%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 100.68,
            "range": "±1.01%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 37461.3,
            "range": "±0.77%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1527.84,
            "range": "±0.51%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 91078.94,
            "range": "±0.61%",
            "unit": "ops/sec",
            "extra": "90 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "f2b86a7d2b5d03d561d32d5a5aea297c008e8f2c",
          "message": "fix coverage ignore markers",
          "timestamp": "2026-08-24T12:22:12+02:00",
          "tree_id": "56f288f8284932dc9e297ed3d4b27ded48b24348",
          "url": "https://github.com/jcubic/lips/commit/f2b86a7d2b5d03d561d32d5a5aea297c008e8f2c"
        },
        "date": 1787567025217,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 90449.13,
            "range": "±1.47%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "array-map: mix",
            "value": 89575.44,
            "range": "±1.05%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 107.9,
            "range": "±0.89%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 38453.74,
            "range": "±0.39%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1456.58,
            "range": "±0.64%",
            "unit": "ops/sec",
            "extra": "43 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 93885.52,
            "range": "±0.45%",
            "unit": "ops/sec",
            "extra": "96 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub T. Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "1185ca7fbca15bbaac361056a858f7e421df09e6",
          "message": "Merge with devel PR #557\n\nversion 1.0.0-beta.23",
          "timestamp": "2026-08-24T20:21:00+02:00",
          "tree_id": "9dc0a8b84e855c886a716032006132bbec15a3c5",
          "url": "https://github.com/jcubic/lips/commit/1185ca7fbca15bbaac361056a858f7e421df09e6"
        },
        "date": 1787595831943,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 86072.99,
            "range": "±1.79%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "array-map: mix",
            "value": 87065.57,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 101.36,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 37003.86,
            "range": "±0.72%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1519.7,
            "range": "±1.33%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 90728.92,
            "range": "±0.84%",
            "unit": "ops/sec",
            "extra": "89 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "7825a95e08801619fdca71122f78287c089bc3c9",
          "message": "version 1.0.0-beta.23",
          "timestamp": "2026-08-24T20:21:46+02:00",
          "tree_id": "5e8891e5347c87aae280b4cc3c2d52ff1e1e5798",
          "url": "https://github.com/jcubic/lips/commit/7825a95e08801619fdca71122f78287c089bc3c9"
        },
        "date": 1787595842505,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 87960.62,
            "range": "±1.57%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 89302.12,
            "range": "±0.6%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 104.6,
            "range": "±0.32%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 38187.25,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1567.78,
            "range": "±0.19%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 93120.45,
            "range": "±0.42%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "1f0b120d3c50befcc63e06b74f74f40dffab9392",
          "message": "version 1.0.0-beta.23.1",
          "timestamp": "2026-08-24T20:55:59+02:00",
          "tree_id": "d8e79d509308c933a2b3d3cc6fda0a74c5a6f80f",
          "url": "https://github.com/jcubic/lips/commit/1f0b120d3c50befcc63e06b74f74f40dffab9392"
        },
        "date": 1787597869331,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 88143.24,
            "range": "±1.34%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 87299.08,
            "range": "±0.6%",
            "unit": "ops/sec",
            "extra": "96 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 104.2,
            "range": "±1.7%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 37262.68,
            "range": "±0.52%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1425.83,
            "range": "±0.26%",
            "unit": "ops/sec",
            "extra": "43 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 89655.63,
            "range": "±0.81%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "a0d1d51bcffddaefa2cfd50cf6a9ceabaaa9d234",
          "message": "DEV build",
          "timestamp": "2026-08-25T21:09:14+02:00",
          "tree_id": "3e33daab1d8d79cefed587478fdb5d55810a0867",
          "url": "https://github.com/jcubic/lips/commit/a0d1d51bcffddaefa2cfd50cf6a9ceabaaa9d234"
        },
        "date": 1787685056843,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 86466.9,
            "range": "±1.05%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 83978.7,
            "range": "±0.8%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 105.9,
            "range": "±3.75%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 36824.34,
            "range": "±0.94%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1532.99,
            "range": "±0.72%",
            "unit": "ops/sec",
            "extra": "46 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 89794.61,
            "range": "±0.99%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "2f03f82c0a94bfee06809f81648874fecba44a75",
          "message": "fix Y combinator ASCII-Art docs",
          "timestamp": "2026-08-28T22:06:02+02:00",
          "tree_id": "ae05042eff69fa1ec94cda938cfeb4b22e0e2c45",
          "url": "https://github.com/jcubic/lips/commit/2f03f82c0a94bfee06809f81648874fecba44a75"
        },
        "date": 1787947665713,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 89950.95,
            "range": "±1.53%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 89577.5,
            "range": "±0.56%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 105.38,
            "range": "±0.48%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 38354.08,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1551.12,
            "range": "±0.25%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 94542.96,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "90 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "19cd5cc8455eb3e9e9d6d0b488710fa37f8aab39",
          "message": "fix outdated comment",
          "timestamp": "2026-08-28T23:12:34+02:00",
          "tree_id": "e30b10e43d3b64aa2adacd8b7f5e8572d49d1ddf",
          "url": "https://github.com/jcubic/lips/commit/19cd5cc8455eb3e9e9d6d0b488710fa37f8aab39"
        },
        "date": 1787993480524,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 87648.11,
            "range": "±1.45%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "array-map: mix",
            "value": 87310.51,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 101.08,
            "range": "±1.98%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 37885.1,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "86 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1527.07,
            "range": "±0.43%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 90805.88,
            "range": "±0.72%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "1adb52e6cb14bd5dac2cacf27f368a4e087a3615",
          "message": "fix symbol syntax extensions (e.g.: empty string interpolation)",
          "timestamp": "2026-08-29T21:54:01+02:00",
          "tree_id": "d8aea0787dec5b6ba83db48e10457198c4e73098",
          "url": "https://github.com/jcubic/lips/commit/1adb52e6cb14bd5dac2cacf27f368a4e087a3615"
        },
        "date": 1788033331033,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 91704.78,
            "range": "±1.46%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "array-map: mix",
            "value": 90783.89,
            "range": "±0.64%",
            "unit": "ops/sec",
            "extra": "96 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 108.92,
            "range": "±0.74%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 38852.7,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1496.84,
            "range": "±0.18%",
            "unit": "ops/sec",
            "extra": "43 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 94840.77,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "96 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "03d58f1ca647833f82ed489bba7c4aeabcdae4c9",
          "message": "fix string intepolation + change syntax #559",
          "timestamp": "2026-08-29T22:36:30+02:00",
          "tree_id": "6b728119a5818fcaa3364fd60c488881538f2977",
          "url": "https://github.com/jcubic/lips/commit/03d58f1ca647833f82ed489bba7c4aeabcdae4c9"
        },
        "date": 1788035940378,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 88229.88,
            "range": "±1.85%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 88370.68,
            "range": "±0.62%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 105.89,
            "range": "±2.11%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 37925.77,
            "range": "±1.32%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1437.47,
            "range": "±0.35%",
            "unit": "ops/sec",
            "extra": "35 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 92247.8,
            "range": "±0.75%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "fa2974c5e3a1a5cc220106295196145ad5680109",
          "message": "fix tests",
          "timestamp": "2026-08-30T02:03:58+02:00",
          "tree_id": "9a129e9d8e15937ded26268154c67cc26fd44345",
          "url": "https://github.com/jcubic/lips/commit/fa2974c5e3a1a5cc220106295196145ad5680109"
        },
        "date": 1788048332851,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 89199.32,
            "range": "±1.39%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 86689.34,
            "range": "±0.93%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 104.46,
            "range": "±0.72%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 37759.56,
            "range": "±0.48%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1433.64,
            "range": "±0.25%",
            "unit": "ops/sec",
            "extra": "42 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 92051.87,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "96 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "1f2a6048e021a2806e649f6ab4a83165381f6933",
          "message": "fix tests",
          "timestamp": "2026-08-30T18:37:18+02:00",
          "tree_id": "4da4c95eb2d30ebd2450ca9d629f9d5d61206004",
          "url": "https://github.com/jcubic/lips/commit/1f2a6048e021a2806e649f6ab4a83165381f6933"
        },
        "date": 1788107948814,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 88260.24,
            "range": "±1.64%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 89364.8,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 103.43,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 37767.96,
            "range": "±0.59%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1524.42,
            "range": "±0.44%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 91920.29,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "3936c021d41919509d9e1deb05bce9d524244329",
          "message": "add SRFI 267",
          "timestamp": "2026-08-30T18:45:32+02:00",
          "tree_id": "86912c76a34c8c9864a0d67f8d0a9887cc5f4f44",
          "url": "https://github.com/jcubic/lips/commit/3936c021d41919509d9e1deb05bce9d524244329"
        },
        "date": 1788108442764,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 88199.75,
            "range": "±1.56%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 87610.79,
            "range": "±0.8%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 100.79,
            "range": "±0.45%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 37561.74,
            "range": "±0.7%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1523.68,
            "range": "±0.32%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 92236.48,
            "range": "±0.54%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "7486a5d26eb83733276db5281228f2e40101bf0c",
          "message": "fix escape ellipsis in syntax-rules",
          "timestamp": "2026-08-30T21:31:05+02:00",
          "tree_id": "125c827fa5821a675475ca84a14414c2b43dd708",
          "url": "https://github.com/jcubic/lips/commit/7486a5d26eb83733276db5281228f2e40101bf0c"
        },
        "date": 1788118367149,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 88706.32,
            "range": "±1.58%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 89793.24,
            "range": "±0.51%",
            "unit": "ops/sec",
            "extra": "96 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 108.87,
            "range": "±0.77%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 38695.25,
            "range": "±0.42%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1427.79,
            "range": "±3.67%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 93959.05,
            "range": "±0.53%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "c57639b219b36be7cd09fb79d1fddd193461db80",
          "message": "fix nested ellipsis in syntax-rules",
          "timestamp": "2026-08-30T22:07:50+02:00",
          "tree_id": "1ea2c84cbd62fa401a7ab6709bfa49df14058c06",
          "url": "https://github.com/jcubic/lips/commit/c57639b219b36be7cd09fb79d1fddd193461db80"
        },
        "date": 1788120572082,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 89781.3,
            "range": "±1.5%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 90292.1,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 104.45,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 38608.1,
            "range": "±0.51%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1555,
            "range": "±0.26%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 93049.6,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "ea500038e9a973c440bedf622bc7d90dd9d417af",
          "message": "fix macroexpand after on level of syntax-rules",
          "timestamp": "2026-08-30T23:13:37+02:00",
          "tree_id": "0294fbb850b5dd9f2b414a5d28d5d45738301b2f",
          "url": "https://github.com/jcubic/lips/commit/ea500038e9a973c440bedf622bc7d90dd9d417af"
        },
        "date": 1788124524359,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 87993.41,
            "range": "±1.53%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 88343.4,
            "range": "±0.75%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 104.04,
            "range": "±0.6%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 38397.68,
            "range": "±0.72%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1551.73,
            "range": "±0.39%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 93246.47,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "90 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "03e9829d7f63ac55e7e9e4b6ccb06bb9621145d9",
          "message": "fix class inside syntax-rules macro #124",
          "timestamp": "2026-08-30T23:23:21+02:00",
          "tree_id": "f7659e22602be593ecfcbc8edbaaf19b79df15f3",
          "url": "https://github.com/jcubic/lips/commit/03e9829d7f63ac55e7e9e4b6ccb06bb9621145d9"
        },
        "date": 1788125104689,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 90412.7,
            "range": "±1.52%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 90660.33,
            "range": "±0.34%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 104.24,
            "range": "±0.44%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 38667.68,
            "range": "±0.67%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1547.3,
            "range": "±0.22%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 94474.17,
            "range": "±0.47%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "f4251334f13a27db195b3ae8392ba4af97575ea9",
          "message": "fix LazyReferences in syntax-rules",
          "timestamp": "2026-08-31T00:45:55+02:00",
          "tree_id": "09ea6618f56ad41663aa091532d3227557958dad",
          "url": "https://github.com/jcubic/lips/commit/f4251334f13a27db195b3ae8392ba4af97575ea9"
        },
        "date": 1788130062455,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 88614.51,
            "range": "±1.36%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 87885.72,
            "range": "±0.67%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 103.61,
            "range": "±0.81%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 38743.45,
            "range": "±0.47%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1550.17,
            "range": "±0.34%",
            "unit": "ops/sec",
            "extra": "35 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 93637.32,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "4b479fd6d6580775d28a6fa70c8207c555fc2b84",
          "message": "fix LazyReferences in syntax-rules",
          "timestamp": "2026-08-31T00:46:09+02:00",
          "tree_id": "6b0688549d62e7a0c681d1ed510935e88cfb3a2a",
          "url": "https://github.com/jcubic/lips/commit/4b479fd6d6580775d28a6fa70c8207c555fc2b84"
        },
        "date": 1788130075724,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 88213.67,
            "range": "±1.59%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 89151.9,
            "range": "±0.43%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 104.17,
            "range": "±0.65%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 38731.86,
            "range": "±0.43%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1544.65,
            "range": "±0.23%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 92578.48,
            "range": "±0.65%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "f28f2492b6d1ac5e7a52340d31b00e6e7159af0a",
          "message": "cleanup after removing clear_gensyms",
          "timestamp": "2026-08-31T01:34:10+02:00",
          "tree_id": "202823beaf517e8f32022f0185d86c23d473a60b",
          "url": "https://github.com/jcubic/lips/commit/f28f2492b6d1ac5e7a52340d31b00e6e7159af0a"
        },
        "date": 1788132967544,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 89153.08,
            "range": "±1.79%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 89541.67,
            "range": "±0.49%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 102.85,
            "range": "±0.86%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 38418.23,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1552.58,
            "range": "±0.22%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 93204.01,
            "range": "±0.94%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "5cacbc241a0bdee14ffc3fd732183543b3436031",
          "message": "throw syntax error when code has cycles",
          "timestamp": "2026-08-31T12:46:02+02:00",
          "tree_id": "2d9be5f9842ff10bfae3cc19fc7b627744c99e98",
          "url": "https://github.com/jcubic/lips/commit/5cacbc241a0bdee14ffc3fd732183543b3436031"
        },
        "date": 1788174909891,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 84635.88,
            "range": "±1.68%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 85060.92,
            "range": "±0.62%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 104.05,
            "range": "±1.15%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 36433.11,
            "range": "±0.57%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1482.75,
            "range": "±0.34%",
            "unit": "ops/sec",
            "extra": "36 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 89070.83,
            "range": "±0.37%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "9692820ab1a0895549611a1ef15d6a0bf5ddd1f3",
          "message": "fix stack trace in REPL",
          "timestamp": "2026-08-31T13:17:46+02:00",
          "tree_id": "7758f6d42af3977dddd1591a8e167636f111e733",
          "url": "https://github.com/jcubic/lips/commit/9692820ab1a0895549611a1ef15d6a0bf5ddd1f3"
        },
        "date": 1788175180626,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 83038.25,
            "range": "±1.43%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 83684.02,
            "range": "±0.39%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 96.94,
            "range": "±0.77%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 35421.79,
            "range": "±0.41%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1522.23,
            "range": "±0.43%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 86276.79,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "93 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "9f6c6101bad0cc1faab069f69b5cd7c67b0bcccb",
          "message": "fix docstrings in `(define name expr \"doc string\")` expression",
          "timestamp": "2026-08-31T21:47:38+02:00",
          "tree_id": "ea57cc9a337bc3329b6661983b7760fb3aace32a",
          "url": "https://github.com/jcubic/lips/commit/9f6c6101bad0cc1faab069f69b5cd7c67b0bcccb"
        },
        "date": 1788205807637,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 85292.68,
            "range": "±2.37%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "array-map: mix",
            "value": 86221.83,
            "range": "±0.65%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 103.21,
            "range": "±1.23%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 36993.39,
            "range": "±0.67%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1448.07,
            "range": "±0.33%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 89886.36,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "f6f2721de217e219e4536f1f4bc3dfde391e79cf",
          "message": "add CHANGELOG to the webiste",
          "timestamp": "2026-09-03T22:28:58+02:00",
          "tree_id": "a82174a89fff6c191f9cf7f9b96a57dfd25b83c3",
          "url": "https://github.com/jcubic/lips/commit/f6f2721de217e219e4536f1f4bc3dfde391e79cf"
        },
        "date": 1788467512777,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 89735.27,
            "range": "±1.52%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 89530.18,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 107.18,
            "range": "±0.69%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 37758.41,
            "range": "±1.69%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1471.79,
            "range": "±0.37%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 90270.03,
            "range": "±2.7%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "7ac616fb20835df4a8ff0d649739a989cd1e6e03",
          "message": "fix equal? on cycles #302",
          "timestamp": "2026-09-03T23:22:07+02:00",
          "tree_id": "23fc4d37b325af68dbd5df8cebcae5df59b92b11",
          "url": "https://github.com/jcubic/lips/commit/7ac616fb20835df4a8ff0d649739a989cd1e6e03"
        },
        "date": 1788470639104,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 84580.79,
            "range": "±1.5%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 85294.79,
            "range": "±0.73%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 99.12,
            "range": "±0.86%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 36275.38,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "88 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1545.8,
            "range": "±0.19%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 88071.46,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "4de3863587b320373fabae2ee48152d8fbf47504",
          "message": "add missing `include-ci`",
          "timestamp": "2026-09-03T23:25:51+02:00",
          "tree_id": "eafe0682103307cbfbeed54ad6f166d41c40e5b8",
          "url": "https://github.com/jcubic/lips/commit/4de3863587b320373fabae2ee48152d8fbf47504"
        },
        "date": 1788470876697,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 86591.17,
            "range": "±1.55%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 86361.61,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 99.3,
            "range": "±9.84%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 36899.63,
            "range": "±1.26%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1475.44,
            "range": "±2.65%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 89805.73,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "95cd1ab4330d7d943507a40237a9a8693a8fa5cc",
          "message": "rename let-env to letenv #436",
          "timestamp": "2026-09-03T23:54:00+02:00",
          "tree_id": "8addc3ca82ad4c2e7c3222b3074b8262dcb82a68",
          "url": "https://github.com/jcubic/lips/commit/95cd1ab4330d7d943507a40237a9a8693a8fa5cc"
        },
        "date": 1788472535825,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 80715.83,
            "range": "±0.9%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "array-map: mix",
            "value": 79552.74,
            "range": "±0.42%",
            "unit": "ops/sec",
            "extra": "96 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 103.01,
            "range": "±0.72%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 33951.73,
            "range": "±0.62%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1480.86,
            "range": "±0.38%",
            "unit": "ops/sec",
            "extra": "43 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 82382.79,
            "range": "±0.97%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "ba685567946cba376355b25b831c959b5fac7757",
          "message": "fix make-promise and update LIPS Scheme signature",
          "timestamp": "2026-09-04T00:26:33+02:00",
          "tree_id": "0a590ac7a0140712b12756a982c25a67e8e92f1f",
          "url": "https://github.com/jcubic/lips/commit/ba685567946cba376355b25b831c959b5fac7757"
        },
        "date": 1788474778496,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 84341.75,
            "range": "±1.45%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 84339.48,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 99.07,
            "range": "±0.64%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 36495.65,
            "range": "±0.7%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1544.81,
            "range": "±0.2%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 88157.93,
            "range": "±0.65%",
            "unit": "ops/sec",
            "extra": "90 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "d280de2928daa912741924a9f76de6e760b8a8b0",
          "message": "add test for binary compiler",
          "timestamp": "2026-09-04T00:34:50+02:00",
          "tree_id": "8f151fbf5b03a0c7a8ee8bbe947a87fdafbf576a",
          "url": "https://github.com/jcubic/lips/commit/d280de2928daa912741924a9f76de6e760b8a8b0"
        },
        "date": 1788475173158,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 85866.08,
            "range": "±1.68%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 85829.49,
            "range": "±0.63%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 102.84,
            "range": "±1.85%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 36507.17,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1464.01,
            "range": "±2.49%",
            "unit": "ops/sec",
            "extra": "35 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 89743.24,
            "range": "±0.48%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "6911788fa52b81f2ab7c18018e4711145faaf7e0",
          "message": "fix typos",
          "timestamp": "2026-09-04T00:40:15+02:00",
          "tree_id": "819c22ec8de25069cc1fbf54d3ef37efb3436d6e",
          "url": "https://github.com/jcubic/lips/commit/6911788fa52b81f2ab7c18018e4711145faaf7e0"
        },
        "date": 1788475464951,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 74364.77,
            "range": "±1.09%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 72819.94,
            "range": "±0.67%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 98.81,
            "range": "±0.98%",
            "unit": "ops/sec",
            "extra": "8 samples"
          },
          {
            "name": "array-map: string",
            "value": 33157.74,
            "range": "±1.01%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1505.98,
            "range": "±0.56%",
            "unit": "ops/sec",
            "extra": "38 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 76180.47,
            "range": "±0.69%",
            "unit": "ops/sec",
            "extra": "90 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub T. Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b5bee8d64e45e756c1443995341bb3614c2d7ec7",
          "message": "Merge pull request #563 from jcubic/dependabot/npm_and_yarn/browserslist-4.28.8\n\nBump browserslist from 4.28.1 to 4.28.8",
          "timestamp": "2026-09-04T13:38:14+02:00",
          "tree_id": "e8c680e1cf5e7f4f841c273da06cbf82be809f32",
          "url": "https://github.com/jcubic/lips/commit/b5bee8d64e45e756c1443995341bb3614c2d7ec7"
        },
        "date": 1788522267960,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 82497.43,
            "range": "±1.32%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "array-map: mix",
            "value": 83674.36,
            "range": "±0.99%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 103.8,
            "range": "±1.09%",
            "unit": "ops/sec",
            "extra": "8 samples"
          },
          {
            "name": "array-map: string",
            "value": 36389.5,
            "range": "±0.61%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1523.71,
            "range": "±1.02%",
            "unit": "ops/sec",
            "extra": "39 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 79701.22,
            "range": "±0.75%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub T. Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "436e541a834e0e5b7dae80b34bbfcdb2d6151dc6",
          "message": "Merge pull request #574 from GhostCoder6969/remove-define-symbol-macro\n\nRemove define-symbol-macro and inline the vector literal",
          "timestamp": "2026-10-07T15:29:36+02:00",
          "tree_id": "acb9a54b2bf77fc40742032c15850df2cc5bd6b4",
          "url": "https://github.com/jcubic/lips/commit/436e541a834e0e5b7dae80b34bbfcdb2d6151dc6"
        },
        "date": 1791379882496,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 85011.71,
            "range": "±1.58%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 85211.81,
            "range": "±0.6%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 104.68,
            "range": "±0.74%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 36341.83,
            "range": "±0.51%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1443.02,
            "range": "±1.89%",
            "unit": "ops/sec",
            "extra": "35 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 87914.92,
            "range": "±0.57%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "9766c2ae84cad6662a6149276dde7ac006fdca0e",
          "message": "prevent unboxing values from records #587",
          "timestamp": "2026-11-07T20:11:35+01:00",
          "tree_id": "ec7d71707b7e285d771eb9c7fc8424a4ec06e3a8",
          "url": "https://github.com/jcubic/lips/commit/9766c2ae84cad6662a6149276dde7ac006fdca0e"
        },
        "date": 1794078804889,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 85666.59,
            "range": "±1.41%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 85697.31,
            "range": "±0.6%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 99.34,
            "range": "±0.89%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 36417.34,
            "range": "±1.45%",
            "unit": "ops/sec",
            "extra": "86 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1532.82,
            "range": "±0.28%",
            "unit": "ops/sec",
            "extra": "33 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 90093.03,
            "range": "±0.62%",
            "unit": "ops/sec",
            "extra": "92 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "24260b55c61db188cad48eddb071cd6fd1506978",
          "message": "version 1.0.0-beta.24",
          "timestamp": "2026-11-21T12:11:05+01:00",
          "tree_id": "28b3a056f90023f1225b0a2d7fbdb675c8f8c90a",
          "url": "https://github.com/jcubic/lips/commit/24260b55c61db188cad48eddb071cd6fd1506978"
        },
        "date": 1795259563594,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 86638.52,
            "range": "±1.91%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "array-map: mix",
            "value": 82954.81,
            "range": "±0.93%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 101.36,
            "range": "±1.38%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 35858.03,
            "range": "±0.72%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1434.43,
            "range": "±2.79%",
            "unit": "ops/sec",
            "extra": "41 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 88509.5,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "771478c6469019ab16e11e07830ee6d0ebaafff5",
          "message": "update deps",
          "timestamp": "2026-11-21T12:49:25+01:00",
          "tree_id": "a2d2a8dc13e0551e30a56d325c12b6fc4da7aa0b",
          "url": "https://github.com/jcubic/lips/commit/771478c6469019ab16e11e07830ee6d0ebaafff5"
        },
        "date": 1795261860895,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 83954.71,
            "range": "±1.17%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "array-map: mix",
            "value": 81990.87,
            "range": "±0.89%",
            "unit": "ops/sec",
            "extra": "95 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 102.68,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "8 samples"
          },
          {
            "name": "array-map: string",
            "value": 35487.49,
            "range": "±0.55%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1512.91,
            "range": "±0.7%",
            "unit": "ops/sec",
            "extra": "38 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 85615.58,
            "range": "±0.68%",
            "unit": "ops/sec",
            "extra": "94 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": false,
          "id": "771478c6469019ab16e11e07830ee6d0ebaafff5",
          "message": "update deps",
          "timestamp": "2026-11-21T12:49:25+01:00",
          "tree_id": "a2d2a8dc13e0551e30a56d325c12b6fc4da7aa0b",
          "url": "https://github.com/jcubic/lips/commit/771478c6469019ab16e11e07830ee6d0ebaafff5"
        },
        "date": 1795286614156,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 80278.1,
            "range": "±1.57%",
            "unit": "ops/sec",
            "extra": "90 samples"
          },
          {
            "name": "array-map: mix",
            "value": 81193.48,
            "range": "±0.72%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 105.63,
            "range": "±0.52%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 34710.44,
            "range": "±0.73%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1516.46,
            "range": "±0.5%",
            "unit": "ops/sec",
            "extra": "38 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 84918.8,
            "range": "±0.58%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub T. Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "d6774e90a3649e3ce4aaabd0cffd9e45f4f6e4b2",
          "message": "fix unboxing values from functions exported from library #594 (#595)",
          "timestamp": "2026-11-29T19:30:12+01:00",
          "tree_id": "c20cc2b68a06ad0863f54603ff5eb9694c717fa0",
          "url": "https://github.com/jcubic/lips/commit/d6774e90a3649e3ce4aaabd0cffd9e45f4f6e4b2"
        },
        "date": 1795977096060,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 84718.72,
            "range": "±1.29%",
            "unit": "ops/sec",
            "extra": "96 samples"
          },
          {
            "name": "array-map: mix",
            "value": 84756.78,
            "range": "±0.56%",
            "unit": "ops/sec",
            "extra": "96 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 102.29,
            "range": "±0.78%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 36266.45,
            "range": "±0.35%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1432.04,
            "range": "±0.59%",
            "unit": "ops/sec",
            "extra": "43 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 88392.11,
            "range": "±0.61%",
            "unit": "ops/sec",
            "extra": "96 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "akysil@users.noreply.github.com",
            "name": "akysil",
            "username": "akysil"
          },
          "committer": {
            "email": "noreply@github.com",
            "name": "GitHub",
            "username": "web-flow"
          },
          "distinct": true,
          "id": "b7c81494bb817d38ddb78e49416c7cba028f87d9",
          "message": "add missing SRFI-193 procedures to the standard library (#597)\n\ncommand-name, command-args, script-file and script-directory were only\ndefined in lib/srfi/193.scm, which is not part of the bundled standard\nlibrary, so they were unbound even though SRFI-193 is listed as builtin.\nscript-file also failed because it used path without requiring it.\nMove them next to command-line in lib/bootstrap.scm.",
          "timestamp": "2026-12-06T01:18:03+01:00",
          "tree_id": "17bf03b3c2fc9199bb4db6266ee9f62ea0ed5b81",
          "url": "https://github.com/jcubic/lips/commit/b7c81494bb817d38ddb78e49416c7cba028f87d9"
        },
        "date": 1796516383355,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 86469.18,
            "range": "±1.83%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "array-map: mix",
            "value": 86448.75,
            "range": "±0.77%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 99.11,
            "range": "±0.87%",
            "unit": "ops/sec",
            "extra": "6 samples"
          },
          {
            "name": "array-map: string",
            "value": 37168.13,
            "range": "±0.53%",
            "unit": "ops/sec",
            "extra": "87 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1581.77,
            "range": "±0.48%",
            "unit": "ops/sec",
            "extra": "34 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 90107.14,
            "range": "±0.77%",
            "unit": "ops/sec",
            "extra": "91 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "73f3fa8098d8b10ee848fda05aca32e646a162ab",
          "message": "update CHANGELOG",
          "timestamp": "2026-12-06T10:08:03+01:00",
          "tree_id": "e210797b68dc8075f9ea9ad1d37b45ef65034c22",
          "url": "https://github.com/jcubic/lips/commit/73f3fa8098d8b10ee848fda05aca32e646a162ab"
        },
        "date": 1796548191097,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 84721.33,
            "range": "±1.2%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 84417.41,
            "range": "±0.66%",
            "unit": "ops/sec",
            "extra": "94 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 110.86,
            "range": "±0.71%",
            "unit": "ops/sec",
            "extra": "7 samples"
          },
          {
            "name": "array-map: string",
            "value": 36133.66,
            "range": "±0.82%",
            "unit": "ops/sec",
            "extra": "89 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1571.65,
            "range": "±0.4%",
            "unit": "ops/sec",
            "extra": "38 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 88310.9,
            "range": "±0.67%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      },
      {
        "commit": {
          "author": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "committer": {
            "email": "jcubic@jcubic.pl",
            "name": "Jakub Jankiewicz",
            "username": "jcubic"
          },
          "distinct": true,
          "id": "abfbe32fb11c00f62c1b251a0516890e7a35a6ad",
          "message": "fix fix unboxing values from promises (`delay`)",
          "timestamp": "2026-12-06T10:15:06+01:00",
          "tree_id": "1de7e52b133839fed82b068867be100a5f58562a",
          "url": "https://github.com/jcubic/lips/commit/abfbe32fb11c00f62c1b251a0516890e7a35a6ad"
        },
        "date": 1796548605344,
        "tool": "benchmarkjs",
        "benches": [
          {
            "name": "array-map: pow",
            "value": 81912.94,
            "range": "±1.14%",
            "unit": "ops/sec",
            "extra": "92 samples"
          },
          {
            "name": "array-map: mix",
            "value": 79918.95,
            "range": "±1.24%",
            "unit": "ops/sec",
            "extra": "93 samples"
          },
          {
            "name": "recursion: nested loops",
            "value": 101.41,
            "range": "±1.36%",
            "unit": "ops/sec",
            "extra": "8 samples"
          },
          {
            "name": "array-map: string",
            "value": 35217.64,
            "range": "±0.94%",
            "unit": "ops/sec",
            "extra": "91 samples"
          },
          {
            "name": "recursion: fib(18)",
            "value": 1535.99,
            "range": "±0.41%",
            "unit": "ops/sec",
            "extra": "52 samples"
          },
          {
            "name": "recursion: fib-map",
            "value": 84759.53,
            "range": "±0.68%",
            "unit": "ops/sec",
            "extra": "95 samples"
          }
        ]
      }
    ]
  }
}