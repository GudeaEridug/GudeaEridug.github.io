---
title: shell-basics
pubDatetime: 2026-12-27T23:46:00Z
tags:
  - shell
description: "Key Linux shell concepts that are easy to forget, including / vs $HOME, sed, and find | wc -l."
---
We use the shell to communicate with the operating system, but while everybody uses it, several concepts/methods are easy to forget or misunderstand. 

1. The shell is just a regular user-space program that acts as a medium allowing users to communicate with the kernel.

2. / is the root directory of the current filesystem, while $HOME is the home directory of the current user.

```bash
gudea@gudea-JIAOLONG-Series:/home$ cd ..
gudea@gudea-JIAOLONG-Series:/$ cd ..
gudea@gudea-JIAOLONG-Series:/$ ls
bin                dev   lib64              mnt   run                 sys
bin.usr-is-merged  etc   lib.usr-is-merged  opt   sbin                tmp
boot               home  lost+found         proc  sbin.usr-is-merged  usr
cdrom              lib   media              root  srv                 var
gudea@gudea-JIAOLONG-Series:/$ 

```

3. The functionality of sed: It is used to replace/delete/filter certain lines within a file *without opening it.* By default, it does not modify the original file; instead, it prints the modified output to standard output. (Add -i to edit in place on GNU/Linux, or -i '' on macOS.)
Syntax: 
sed [option] 's/apple/orange/g' filename.txt -> replace every occurrence of "apple" with "orange" on each line
sed '3d' file.txt -> delete line 3

4. The output of find ~/Downloads | wc -l is usually much larger than the number of visible files in that directory. By default, find traverses all subdirectories and prints every item's path—including the directory itself, hidden files, subdirectories, and symbolic links.

The `find ~/Downloads` command by default counts the `~/Downloads` directory itself as one line of output (even if the directory is empty, the result is 1 instead of 0).



