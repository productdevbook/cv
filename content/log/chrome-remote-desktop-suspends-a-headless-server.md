---
title: Chrome Remote Desktop suspends a headless server
date: 2026-09-18
description: "A headless Ubuntu server put itself to sleep and the provider panel reported it as powered off. It was running a desktop session it did not need, and that session's power manager asked systemd to suspend."
drawing: asleep
tags:
  - linux
  - systemd
  - suspend
---

A headless Ubuntu 24.04 server stopped responding. The provider panel reported `Server is shut off` and a hardware reset changed nothing. Nothing had crashed: the disks were healthy, the array was intact and the filesystem was clean.

It had suspended itself, twenty minutes after boot.

## $ what it looks like

```
Sep 18 00:25:54 server1 systemd-logind[1079]: The system will suspend now!
Sep 18 00:25:54 server1 kernel: PM: suspend entry (deep)
```

`PM: suspend entry (deep)` is S3. The machine is not down, it is asleep in RAM, waiting for a wake event that a rack-mounted server never receives. A provider panel cannot tell that apart from powered off, and a hardware reset does nothing to a board drawing no power — the control that works is the power button.

## $ where the request came from

`logind.conf` had no overrides, so `IdleAction` was at its default of `ignore`. logind did not decide this on a timer; something asked it over D-Bus.

The same boot shows what was there to ask:

```
00:05:53  systemd: Started chrome-remote-desktop@mkpc.service
00:05:54  chrome-remote-desktop: startxfce4: X server already running on display :20
00:05:55  chrome-remote-desktop[1298]: (xfce4-power-manager:2321)
          Unable to inhibit systemd sleep: AccessDenied: Permission denied
00:25:54  systemd-logind: The system will suspend now!
```

Chrome Remote Desktop runs whatever `~/.chrome-remote-desktop-session` names. On this host that file is one line:

```
exec /usr/bin/startxfce4
```

So the service starts a full XFCE session, and `xfce4-power-manager` comes up inside it — which is why its warnings arrive as the service's own session output. No `xfce4-power-manager.xml` existed, so it ran the package default: suspend after twenty minutes of inactivity. It measures the graphical session, not SSH, so an open SSH connection does not reset it.

systemd does not log the sender of a `Suspend()` call, so that last step is not recorded. It is the only sleep-policy component installed, it was running in a session that had just opened, and the suspend arrived twenty minutes later.

## $ why it took four months to appear

The session only starts at boot, and the machine had been up since May. A kernel update reboot started it for the first time since then, and the timer finished its count with nobody connected.

## $ fix

Masking the sleep targets is the part that holds, because it does not depend on working out which process asked:

```bash
systemctl mask sleep.target suspend.target hibernate.target \
               hybrid-sleep.target suspend-then-hibernate.target
hostnamectl set-chassis server
```

Then remove the policy itself. To keep the remote desktop, purge only the power managers:

```bash
apt purge xfce4-power-manager gnome-power-manager
```

It can be applied offline from a rescue system with `systemctl --root=/mnt mask ...`, which is worth doing before the first boot back.

A server booting to `graphical.target` is worth questioning, but check before you change it — services get attached to that target. On the host above, `code-server` and `ollama` were both wanted by it, and switching the default to `multi-user.target` would have stopped them starting.

## $ check your own host

If you keep a coding agent around, hand it this and let it look. It only reads.

```
Check whether this Linux server can suspend itself, and whether it already has.
Run these, show me the real output, and change nothing:

  systemctl get-default
  hostnamectl chassis
  systemctl is-enabled sleep.target suspend.target
  dpkg -l | grep -E "xfce4-power-manager|gnome-power-manager|chrome-remote-desktop"
  ls -d /var/log/journal
  journalctl | grep -i "suspend entry"
  cat ~/.chrome-remote-desktop-session 2>/dev/null

On a healthy headless server: default target is multi-user.target, chassis is
server, sleep.target and suspend.target are masked, no desktop power manager is
installed, /var/log/journal exists, and nothing matches "suspend entry".

Tell me which of those are wrong and what each one risks. If anything on this
machine starts a graphical session, name what starts it and what runs inside it.
If "suspend entry" matches, this has already happened: find the boot it happened
on and show me the twenty lines before it.

Before changing anything, check what is wanted by graphical.target — services get
attached to it, and lowering the default target can stop them starting. Propose
the fix and wait for me to agree.
```

A healthy host makes that a short conversation. A host that answers `graphical.target`, `desktop`, or a non-zero `suspend entry` count is one reboot away from the same twenty minutes.
