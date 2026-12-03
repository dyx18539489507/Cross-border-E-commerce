import type { DistributionJobStatus, DistributionResultStatus } from '@/types/distribution'

export const getJobStatusText = (status: DistributionJobStatus) => {
  switch (status) {
    case 'pending':
      return '待处理'
    case 'scheduled':
      return '已排期'
    case 'processing':
      return '处理中'
    case 'completed':
      return '全部成功'
    case 'partially_failed':
      return '部分失败'
    case 'failed':
      return '失败'
    default:
      return status
  }
}

export const getResultStatusText = (status: DistributionResultStatus) => {
  switch (status) {
    case 'pending':
      return '待处理'
    case 'scheduled':
      return '已排期'
    case 'processing':
      return '处理中'
    case 'success':
      return '成功'
    case 'failed':
      return '失败'
    default:
      return status
  }
}

export const getPlatformLabel = (platform: string) => {
  const labels: Record<string, string> = {
    pinterest: 'Pinterest',
    reddit: 'Reddit',
    discord: 'Discord'
  }
  return labels[platform] || platform
}
