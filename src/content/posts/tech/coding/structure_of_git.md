---
title: Structure Of Git
pubDatetime: 2026-12-30T03:02:00
tags:
  - version control
  - git
description: none
---
If you use GitHub and run git pull and git push every day, you know how convenient it is for software developers, especially when collaborating as a team. But most people treat it like magic—a black box that just works on its own. Learning how it is built, however, will both clear the myth out of your head, and gives you an **intuitive understanding** of the implementation of the mapping and hashing. In this post, I'll break down Git's basic logic and structure.

![](@/assets/images/githubmeme.png)

Let's begin with the overall structure. Git's core logic is that all existing objects are immutable: any change creates new objects, while unchanged parts simply reuse pointers to the old ones. File contents are stored as **blobs** and directories as **trees**. They live in a key-value store (the object database in `.git/objects`), where each key is an object's hash—so the structure looks like `{tree_hash: {"file.txt": blob_hash, "subdir": subtree_hash}}` → `{blob_hash: file_content}`, and it's recursive.

At the top of this structure is a **commit**, which records metadata like the author, timestamp, and commit message, and points to the root tree (along with any parent commits). Every commit references a single root tree; if the root directory contains only files, that tree simply maps each filename to its blob hash, like `{tree_hash: {"file1.txt": blob_hash_1, "file2.txt": blob_hash_2}}`. It acts as the final stamp sealing that set of changes as complete. In DBMS terms, it's similar to durability: committed transactions whose logs are flushed at commit—or whose changes were already persisted by a checkpoint—can survive a crash.

When it comes to tracking history, the snapshot above acts as a single unit, giving us `HEAD` → `branch` → (`commit` → `tree` → `blob`). So it's `HEAD`, branches, and commits that handle version history. A branch is a movable label pointing to the tip (latest commit) of a line of development. `HEAD` normally references the active branch, so whenever you create a new commit, Git places it on top of that commit and advances the branch pointer. Of course, `HEAD` can also point directly to any commit in the graph (which is actually a DAG). If you make commits in that detached `HEAD` state and then switch away, Git shows a warning like: `Warning: you are leaving 1 commit behind, not connected to any of your branches: ...`

So when you run a diff between two snapshots, Git walks down both trees: starting from `HEAD` (or a given commit), it follows references to each root tree and down to the changed blobs. A brute-force scan across every node in a tree takes O(N) time—or O(N + S) when factoring in outputting the results—but because Git skips any subtrees that share the same hash, it usually only visits the modified paths. Also, traditional Git repositories use 160-bit SHA-1 hashes, giving 2^160 possible values. Because accidental collisions are extraordinarily rare, Git doesn't resolve collisions in the object database like a traditional hash map does—though it does include collision detection for crafted SHA-1 attacks and supports 256-bit SHA-256 as an alternative.

![What Pruning looks like. It is faster and more efficient.](@/assets/images/prunching.png)

Once a commit is made, it can't be easily removed without rewriting history (for example, with `git filter-repo` and a force-push). So if sensitive data like an API key gets leaked anywhere in your commit history, revoking it immediately is both easier and essential—especially in a public repo, where anyone (like automated bots) can quickly spot and copy it. As for the 2^160 possible SHA-1 hashes, Git doesn't pre-allocate 2^160 buckets. Instead, it shards loose objects under `.git/objects/` using the first two hex characters as a subdirectory name (up to 256 "buckets," `00`–`ff`) and the remaining 38 characters as the filename, while still keeping the full 160-bit hash for uniqueness.

Git’s SHA-1 hash acts like a deterministic pseudo-random generator—essentially the first step of a regular hash map—turning content into a uniform 160-bit fingerprint. For disk lookup, Git only groups objects into 256 buckets (by the first byte) and matches the remaining bits inside, rather than creating 2^160 buckets. A true collision only happens when two different objects share all 160 bits, not when they land in the same bucket.

For anyone already familiar with common Git commands, here's my understanding of Git's structure. And if you've only learned a few basics so far, understanding that structure will make it much easier to grasp more advanced commands!
