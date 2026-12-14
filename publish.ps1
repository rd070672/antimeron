# Windows PowerShell 5.1
param(
    [string]$Message = ('Wiki を更新 ' + (Get-Date -Format 'yyyy-MM-dd HH:mm')),
    [switch]$Preview
)
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$site = 'https://rd070672.github.io/antimeron/'
$repo = 'rd070672/antimeron'
$origin = 'https://rd070672@github.com/rd070672/antimeron.git'
$identity = 'rd070672 <53816929+rd070672@users.noreply.github.com>'

function Invoke-WikiGit {
    & git -c core.quotepath=false @args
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

Push-Location -LiteralPath $PSScriptRoot
try {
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
    if (Invoke-WikiGit ls-files -- 'AGENTS.md' ':(glob)**/AGENTS.md') { throw '作業用の AGENTS.md が公開対象です。ステージから外してください。' }

    # Respect an explicit selection. Otherwise include only site content and navigation.
    $paths = @('src', '.vitepress/config.mts', '.vitepress/theme', 'README.md')
    $staged = @(Invoke-WikiGit diff --cached --name-only)
    if ($staged.Count) {
        Write-Host 'ステージ済みの変更だけをコミットします。'
        Invoke-WikiGit diff --cached --stat
    } else {
        if (Invoke-WikiGit ls-files --deleted -- @paths) { throw '削除を検出しました。意図した削除は git add で公開対象を明示してください。' }
        $other = @(Invoke-WikiGit ls-files --others --exclude-standard -- @paths |
            Where-Object { $_ -notmatch '\.(md|png|jpe?g|gif|svg|webp|avif|ico|pdf)$' })
        if ($other.Count) { throw "自動追加の対象外です。公開するファイルを git add で指定してください。 $other" }
        Write-Host '記事・画像・目次・テーマ・README の変更をコミットします。'
        Invoke-WikiGit status --short --untracked-files=all -- @paths
    }
    Write-Host '未送信のコミット（手元の origin/main との差分）'
    Invoke-WikiGit log --oneline origin/main..HEAD
    if ($Preview) {
        Write-Host '確認のみ。コミットと送信は行っていません。'
        return
    }

    Invoke-WikiGit fetch --quiet --no-tags origin main
    $remote = Invoke-WikiGit rev-parse FETCH_HEAD
    if ((Invoke-WikiGit merge-base HEAD $remote) -ne $remote) { throw 'GitHub 側に新しい変更があります。取り込んでから再実行してください。' }
    if (!$staged.Count) { Invoke-WikiGit add -- @paths }
    if (Invoke-WikiGit diff --cached --name-only) {
        Invoke-WikiGit commit -m $Message
    }
    $sha = Invoke-WikiGit rev-parse HEAD
    if ($sha -ne $remote) {
        Invoke-WikiGit push origin "$($sha):refs/heads/main"
    } else {
        Write-Host '未送信の変更はありません。現在の公開状態を確認します。'
    }
    Wait-WikiPublication $sha
} catch {
    Write-Host "停止  $($_.Exception.Message)" -ForegroundColor Red
    exit 1
} finally {
    Pop-Location
}
