---
title: "Does my operating system have prerequisites?"
description: "You can check whether your operating system has prerequisites for installing dbt v1."
sidebar_label: 'dbt v1 system prerequisites'
id: install-pip-os-prereqs.md

---

Your operating system may require pre-installation setup before installing <Constant name="dbtv1" /> with pip. After downloading and installing any dependencies specific to your development environment, you can proceed with the [pip installation of <Constant name="dbtv1" />](/docs/local/install-dbt).

### CentOS

CentOS requires Python and some other dependencies to successfully install and run <Constant name="dbtv1" />.

To install Python and other dependencies:

```shell

sudo yum install redhat-rpm-config gcc libffi-devel \
  python-devel openssl-devel

```

### MacOS

The MacOS requires Python 3.8 or higher to successfully install and run <Constant name="dbtv1" />.

To check the Python version:

```shell

python --version

```

If you need a compatible version, you can download and install [Python version 3.9 or higher for MacOS](https://www.python.org/downloads/macos).

If your machine runs on an Apple M1 architecture, we recommend that you install dbt via [Rosetta](https://support.apple.com/en-us/HT211861). This is necessary for certain dependencies that are only supported on Intel processors.
### Ubuntu/Debian

Ubuntu requires Python and other dependencies to successfully install and run <Constant name="dbtv1" />.

To install Python and other dependencies:

```shell

sudo apt-get install git libpq-dev python-dev python3-pip
sudo apt-get remove python-cffi
sudo pip install --upgrade cffi
pip install cryptography~=3.4

```

### Windows

Windows requires Python and git to successfully install and run <Constant name="dbtv1" />.

Install [<Constant name="git" /> for Windows](https://git-scm.com/downloads) and [Python version 3.9 or higher for Windows](https://www.python.org/downloads/windows/).

For further questions, please see the [Python compatibility FAQ](/faqs/Core/install-python-compatibility)
