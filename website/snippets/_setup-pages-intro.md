
<ul>
    {props.v2Url && (
      <li><strong><Constant name="fusion" /></strong>: <ProductCard text="Compatible" url={props.v2Url} /></li>
    )}
    <li><strong>Maintained by</strong>: {props.meta.maintained_by}</li>
    <li><strong>Authors</strong>: {props.meta.authors}</li>
    <li><strong>GitHub repo</strong>: <a href={`https://github.com/${props.meta.github_repo}`}>{props.meta.github_repo}</a>   <a href={`https://github.com/${props.meta.github_repo}`}><img src={`https://img.shields.io/github/stars/${props.meta.github_repo}?style=for-the-badge`}/></a></li>
    <li><strong>PyPI package</strong>: <code>{props.meta.pypi_package}</code> <a href={`https://badge.fury.io/py/${props.meta.pypi_package}`}><img src={`https://badge.fury.io/py/${props.meta.pypi_package}.svg`}/></a></li>
    <li><strong>Slack channel</strong>: <a href={props.meta.slack_channel_link}>{props.meta.slack_channel_name}</a></li>
    <li><strong>Supported dbt version</strong>: {props.meta.min_core_version} and newer</li>
    <li><strong><Constant name="dbt" /> support</strong>: {props.meta.cloud_support}</li>
    <li><strong>Minimum data platform version</strong>: {props.meta.min_supported_version}</li>
    </ul>

<h2> Installing {props.meta.pypi_package}</h2>

{props.children}

{!props.children && (
  <>
    Use `pip` to install the adapter. Use the following command for installation:
  </>
)}

<code>python -m pip install {props.installPackages || props.meta.pypi_package}</code>

{props.meta.config_page && (
  <>
    <h2> Configuring {props.meta.pypi_package} </h2>

    <p>For {props.meta.platform_name}-specific configuration, please refer to <a href={props.meta.config_page}>{props.meta.platform_name} configs.</a> </p>
  </>
)}

