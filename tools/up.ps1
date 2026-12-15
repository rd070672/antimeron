# Windows PowerShell 5.1 / PowerShell 7
if ($args.Count) { Write-Host '公開するときは引数なしで .\up を実行してください。'; exit 1 }
$root = Split-Path -Parent $PSScriptRoot
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$site = 'https://rd070672.github.io/antimeron/'
$repo = 'rd070672/antimeron'
$origin = 'https://rd070672@github.com/rd070672/antimeron.git'
$identity = 'rd070672 <53816929+rd070672@users.noreply.github.com>'

function Invoke-WikiGit {
    & git --no-pager -c core.quotepath=false @args
    if ($LASTEXITCODE -ne 0) { throw "git $($args[0]) に失敗しました。" }
}

function Wait-WikiPublication([string]$sha) {
    $actions = "https://github.com/$repo/actions/workflows/deploy.yml"
    $runs = "https://api.github.com/repos/$repo/actions/workflows/deploy.yml/runs?branch=main&head_sha=$sha&per_page=1"
    $deadline = [DateTime]::UtcNow.AddMinutes(15)
    $last = ''
    $useApi = $true
    Write-Host "公開を確認中  $sha"
    Write-Host $actions
    while ([DateTime]::UtcNow -lt $deadline) {
        $run = $null
        if ($useApi) {
            try {
                $result = Invoke-RestMethod -Uri $runs -TimeoutSec 15
                $run = $result.workflow_runs | Select-Object -First 1
            } catch {
                # The public API can be rate-limited. Pages still identifies the deployed commit.
                Write-Warning 'Actions の状況を取得できないため、公開サイトで反映を確認します。'
                $useApi = $false
            }
        }
        if ($run -and $run.head_sha -eq $sha) {
            $actions = $run.html_url
            $status = "Actions #$($run.run_number)  $($run.status) $($run.conclusion)"
            if ($status -ne $last) {
                Write-Host "$status  $actions"
                $last = $status
            }
            if ($run.status -eq 'completed' -and $run.conclusion -ne 'success') {
                throw "公開処理は $($run.conclusion) で終了しました。 $actions"
            }
        }
        if (!$run -or $run.status -eq 'completed') {
            try {
                $revision = Invoke-WebRequest -UseBasicParsing -Uri ($site + "revision.txt?v=$sha") -Headers @{'Cache-Control'='no-cache'} -TimeoutSec 15
                $deployed = [Text.Encoding]::UTF8.GetString($revision.RawContentStream.ToArray()).Trim()
                if ($deployed -eq $sha) {
                    $page = Invoke-WebRequest -UseBasicParsing -Uri $site -TimeoutSec 15
                    if ($page.StatusCode -eq 200) {
                        Write-Host "公開完了  $site" -ForegroundColor Green
                        return
                    }
                }
            } catch {
                Write-Host '公開サイトへの反映を待っています。'
            }
        }
        Start-Sleep -Seconds 20
    }
    throw "15 分以内に公開を確認できませんでした。 $actions"
}

function Assert-SitePath([string]$path) {
    if ($path -notmatch '^(src/|\.vitepress/(theme/|config\.mts$|math-cache\.mjs$)|README\.md$|package(?:-lock)?\.json$|\.github/workflows/deploy\.yml$)' -or
        $path -match '(^|/)(arch|\.cache|\.git|node_modules|AGENTS\.md|CLAUDE\.md|\.env[^/]*)(/|$)') {
        throw "サイト外のファイルが含まれています。送信を中止しました。 $path"
    }
}

function Assert-PublicFile([string]$path) {
    $full = Join-Path $root $path
    if (!(Test-Path -LiteralPath $full -PathType Leaf)) { return }
    if ((Get-Item -LiteralPath $full -Force).Attributes -band [IO.FileAttributes]::ReparsePoint) {
        if ((Get-Item -LiteralPath $full -Force).LinkType) { throw "リンク先のファイルは公開できません。 $path" }
    }
    if ($path -like 'src/*') {
        $old = Join-Path $root ('arch/' + $path.Substring(4))
        if ((Test-Path -LiteralPath $old -PathType Leaf) -and
            (Get-FileHash -LiteralPath $full).Hash -eq (Get-FileHash -LiteralPath $old).Hash) {
            throw "退避原稿と同一のファイルがあります。 $path"
        }
    }
    if ($path -like '*.md') {
        $text = [IO.File]::ReadAllText($full)
        if ($path -match '/(?:drafts?|下書き)(?:/|\.)|[._-](?:draft|下書き|bak|backup)\.md$' -or
            $text -match '(?ims)\A---\r?\n(?:(?!^---\s*$).)*?^(?:draft:\s*true|published:\s*false)\s*(?:#.*)?$') {
            throw "下書きを .cache/articles/ へ移してから公開してください。 $path"
        }
    }
}

Push-Location -LiteralPath $root
try {
    if (!(Get-Command git.exe -ErrorAction SilentlyContinue)) {
        $bundled = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\native\git\cmd'
        if (Test-Path -LiteralPath (Join-Path $bundled 'git.exe')) { $env:Path = "$bundled;$env:Path" }
    }
    [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
    if ((Invoke-WikiGit branch --show-current) -ne 'main') { throw 'main ブランチで実行してください。' }
    foreach ($url in @((Invoke-WikiGit remote get-url origin)) + @(Invoke-WikiGit remote get-url --push --all origin)) {
        if ($url -cne $origin) { throw 'origin が rd070672 用の antimeron ではありません。' }
    }
    foreach ($key in 'GIT_AUTHOR_IDENT','GIT_COMMITTER_IDENT') {
        if (!(Invoke-WikiGit var $key).StartsWith("$identity ")) { throw 'Git の名義が rd070672 と一致しません。' }
    }
    foreach ($state in 'MERGE_HEAD','CHERRY_PICK_HEAD','REVERT_HEAD','rebase-apply','rebase-merge') {
        if (Test-Path -LiteralPath (Invoke-WikiGit rev-parse --git-path $state)) { throw '進行中の Git 操作を先に完了してください。' }
    }
    $paths = @('src', '.vitepress/config.mts', '.vitepress/math-cache.mjs', '.vitepress/theme', 'README.md',
               'package.json', 'package-lock.json', '.github/workflows/deploy.yml')
    Invoke-WikiGit fetch --quiet --no-tags origin main
    $remote = Invoke-WikiGit rev-parse FETCH_HEAD
    if ((Invoke-WikiGit merge-base HEAD $remote) -ne $remote) { throw 'GitHub 側の更新を先に取り込んでください。' }
    if (Invoke-WikiGit ls-files '--' arch AGENTS.md) { throw '退避ファイルや執筆指示が Git に登録されています。' }

    $staged = @(Invoke-WikiGit diff --cached --no-renames --name-only)
    foreach ($path in $staged) { Assert-SitePath $path }
    $pending = @(Invoke-WikiGit log --format= --name-only --no-renames "$remote..HEAD" | Where-Object { $_ } | Sort-Object -Unique)
    foreach ($path in $pending) { Assert-SitePath $path }
    $local = @(Invoke-WikiGit diff --name-only --no-renames HEAD '--' @paths
               Invoke-WikiGit ls-files --others --exclude-standard '--' @paths)
    $partial = @(Invoke-WikiGit diff --name-only --no-renames '--' @paths | Where-Object { $_ -in $staged })
    if ($partial.Count) { throw "一部だけがステージされています。内容をそろえてください。 $partial" }
    foreach ($path in ($local + $pending | Sort-Object -Unique)) {
        Assert-SitePath $path
        Assert-PublicFile $path
    }
    if ($local.Count) {
        Invoke-WikiGit status --short --untracked-files=all '--' @paths
        Invoke-WikiGit --literal-pathspecs add -A '--' @local
        $selected = @(Invoke-WikiGit diff --cached --no-renames --name-only)
        foreach ($path in $selected) {
            if ($path -notin $local) { throw "確認中に変更がありました。 $path" }
        }
        if ($selected.Count) {
            Invoke-WikiGit diff --cached --check
            Invoke-WikiGit commit -m ('Wiki を更新 ' + (Get-Date -Format 'yyyy-MM-dd HH:mm'))
        }
    }
    $sha = Invoke-WikiGit rev-parse HEAD
    if ($sha -eq $remote) { Write-Host '未公開の変更はありません。'; return }
    $articles = @(Invoke-WikiGit diff --name-only --diff-filter=AM --no-renames $remote HEAD '--' src |
        Where-Object { $_ -match '^src/.+\.md$' })
    Invoke-WikiGit push origin "$($sha):refs/heads/main"
    Wait-WikiPublication $sha
    foreach ($file in $articles) {
        $url = $site + ($file -replace '^src/|\.md$','' -replace '^index$','')
        Write-Host $url
    }
} catch {
    Write-Host "停止  $($_.Exception.Message)" -ForegroundColor Red
    exit 1
} finally {
    Pop-Location
}
